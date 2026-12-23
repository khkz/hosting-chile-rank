// Helpers de seguridad compartidos por edge functions.
// - requireAdmin: valida JWT + rol admin server-side (tabla user_roles) o secreto de servicio para cron.
// - rateLimited: rate limit por IP en memoria (sliding window, por instancia edge).

import { createClient } from "npm:@supabase/supabase-js@2";

export type AdminCheck = { ok: true; via: "service" | "admin"; userId?: string } | { ok: false; status: number; error: string };

export async function requireAdmin(req: Request): Promise<AdminCheck> {
  // 1) Invocaciones de cron / servidor: secreto sólo del lado servidor.
  //    Nunca se acepta una clave expuesta al navegador (VITE_*).
  const serviceSecret = Deno.env.get("ADMIN_SECRET_KEY");
  const provided = req.headers.get("x-service-secret");
  if (serviceSecret && provided && provided === serviceSecret) {
    return { ok: true, via: "service" };
  }


  // 1b) Tareas programadas (pg_cron): secreto generado y guardado en Vault,
  //     comprobado en la base; nunca sale del servidor.
  const cronSecret = req.headers.get("x-cron-secret");
  if (cronSecret) {
    const svc = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
    );
    const { data: valid } = await svc.rpc("verify_cron_secret", { _candidate: cronSecret });
    if (valid === true) return { ok: true, via: "service" };
    return { ok: false, status: 401, error: "No autorizado" };
  }

  // 2) Usuario autenticado con rol admin verificado server-side.
  const authHeader = req.headers.get("Authorization");
  if (!authHeader?.startsWith("Bearer ")) {
    return { ok: false, status: 401, error: "No autorizado" };
  }
  const token = authHeader.slice("Bearer ".length);

  const anon = createClient(
    Deno.env.get("SUPABASE_URL")!,
    Deno.env.get("SUPABASE_ANON_KEY")!,
  );
  const { data, error } = await anon.auth.getClaims(token);
  const userId = data?.claims?.sub as string | undefined;
  if (error || !userId) {
    return { ok: false, status: 401, error: "No autorizado" };
  }

  const admin = createClient(
    Deno.env.get("SUPABASE_URL")!,
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
  );
  const { data: role } = await admin
    .from("user_roles")
    .select("role")
    .eq("user_id", userId)
    .eq("role", "admin")
    .maybeSingle();

  if (!role) {
    return { ok: false, status: 403, error: "Requiere rol admin" };
  }
  return { ok: true, via: "admin", userId };
}

/** Id del usuario con sesión válida, o null (la clave anónima no cuenta como sesión). */
export async function getAuthUserId(req: Request): Promise<string | null> {
  const authHeader = req.headers.get("Authorization");
  if (!authHeader?.startsWith("Bearer ")) return null;
  const anon = createClient(
    Deno.env.get("SUPABASE_URL")!,
    Deno.env.get("SUPABASE_ANON_KEY")!,
  );
  const { data, error } = await anon.auth.getClaims(authHeader.slice("Bearer ".length));
  const claims = data?.claims as { sub?: string; role?: string } | undefined;
  if (error || !claims?.sub || claims.role !== "authenticated") return null;
  return claims.sub;
}

export function adminDenied(check: Extract<AdminCheck, { ok: false }>, headers: Record<string, string>): Response {
  return new Response(JSON.stringify({ error: check.error }), {
    status: check.status,
    headers: { ...headers, "Content-Type": "application/json" },
  });
}

// ---- Rate limit por IP (memoria por instancia edge) ----
const buckets = new Map<string, number[]>();

export function clientIp(req: Request): string {
  return req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
}

export function rateLimited(key: string, max: number, windowMs: number): boolean {
  const now = Date.now();
  const arr = (buckets.get(key) ?? []).filter((t) => now - t < windowMs);
  arr.push(now);
  buckets.set(key, arr);
  if (buckets.size > 1000) {
    for (const [k, v] of buckets) {
      if (!v.length || now - v[v.length - 1] > windowMs) buckets.delete(k);
    }
  }
  return arr.length > max;
}

export function rateLimitResponse(headers: Record<string, string>): Response {
  return new Response(
    JSON.stringify({ error: "rate_limited", message: "Demasiadas consultas. Intenta de nuevo en unos minutos." }),
    { status: 429, headers: { ...headers, "Content-Type": "application/json" } },
  );
}

// ---- Huella de IP y tope diario persistente (sobrevive a reinicios de instancia) ----
export async function ipHash(req: Request, scope: string): Promise<string> {
  const data = new TextEncoder().encode(
    `${clientIp(req)}::${scope}::${Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? ""}`,
  );
  const buf = await crypto.subtle.digest("SHA-256", data);
  return Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, "0")).join("");
}

/**
 * Cuenta una solicitud en seo_audit_rate_limit (clave = ámbito + huella de IP + día)
 * y devuelve true cuando la IP ya agotó su cupo diario. Purga filas de más de 7 días.
 */
// deno-lint-ignore no-explicit-any
export async function dailyIpLimitExceeded(admin: any, req: Request, scope: string, max: number): Promise<boolean> {
  return dailyKeyLimitExceeded(admin, `${scope}:${await ipHash(req, scope)}`, max);
}

/**
 * Tope diario total de un ámbito, sumando a todos los visitantes. Acota el gasto
 * de un servicio de pago aunque el llamante cambie de IP o falsee su cabecera.
 */
export function dailyGlobalLimitExceeded(admin: any, scope: string, max: number): Promise<boolean> {
  return dailyKeyLimitExceeded(admin, `${scope}:global`, max);
}

async function dailyKeyLimitExceeded(admin: any, key: string, max: number): Promise<boolean> {
  const today = new Date().toISOString().slice(0, 10);
  const { data } = await admin
    .from("seo_audit_rate_limit")
    .select("count")
    .eq("ip_hash", key)
    .eq("bucket_date", today)
    .maybeSingle();
  const current = data?.count ?? 0;
  if (current >= max) return true;
  await admin.from("seo_audit_rate_limit").upsert(
    { ip_hash: key, bucket_date: today, count: current + 1, last_request_at: new Date().toISOString() },
    { onConflict: "ip_hash,bucket_date" },
  );
  if (Math.random() < 0.02) {
    const cutoff = new Date(Date.now() - 7 * 86_400_000).toISOString().slice(0, 10);
    await admin.from("seo_audit_rate_limit").delete().lt("bucket_date", cutoff);
  }
  return false;
}
