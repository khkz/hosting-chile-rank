// Registra un voto de apoyo a un reclamo o de utilidad a una reseña.
// La huella del votante se calcula en el servidor: el navegador no puede elegirla,
// así que una misma conexión cuenta una sola vez por reclamo o reseña.

import { createClient } from "npm:@supabase/supabase-js@2";
import { clientIp, getAuthUserId, ipHash, rateLimited, rateLimitResponse } from "../_shared/security.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...corsHeaders, "Content-Type": "application/json" } });

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** Dirección interna derivada de la huella: permite la unicidad sin guardar la IP real. */
function pseudoAddress(hash: string): string {
  const hex = "fd" + hash.slice(0, 30);
  return hex.match(/.{4}/g)!.join(":");
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "method_not_allowed" }, 405);

  if (rateLimited(`vote:${clientIp(req)}`, 20, 60_000)) return rateLimitResponse(corsHeaders);

  let body: { kind?: unknown; id?: unknown };
  try {
    body = await req.json();
  } catch {
    return json({ error: "invalid_json" }, 400);
  }
  const { kind, id } = body;
  if ((kind !== "complaint" && kind !== "review") || typeof id !== "string" || !UUID.test(id)) {
    return json({ error: "invalid_request" }, 400);
  }

  const admin = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
  const hash = await ipHash(req, "vote");

  let error: { code?: string; message: string } | null = null;

  if (kind === "complaint") {
    // Solo se apoya un reclamo ya publicado.
    const { data: complaint } = await admin
      .from("public_complaints").select("id").eq("id", id).in("status", ["verified", "resolved"]).maybeSingle();
    if (!complaint) return json({ error: "not_found" }, 404);
    ({ error } = await admin.from("complaint_votes").insert({ complaint_id: id, ip_hash: hash }));
  } else {
    // Solo se vota una reseña ya aprobada.
    const { data: review } = await admin
      .from("hosting_reviews").select("id").eq("id", id).eq("status", "approved").maybeSingle();
    if (!review) return json({ error: "not_found" }, 404);
    const userId = await getAuthUserId(req);
    ({ error } = await admin.from("review_helpful_votes").insert(
      userId
        ? { review_id: id, user_id: userId, ip_address: pseudoAddress(hash) }
        : { review_id: id, user_id: null, ip_address: pseudoAddress(hash) },
    ));
  }

  if (!error) return json({ status: "ok" });
  if (error.code === "23505") return json({ status: "duplicate" });
  console.error("[cast-vote]", error.message);
  return json({ error: "vote_failed" }, 500);
});
