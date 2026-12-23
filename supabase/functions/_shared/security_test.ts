import { assertEquals } from "https://deno.land/std@0.224.0/assert/mod.ts";
import { dailyGlobalLimitExceeded } from "./security.ts";

/** Doble mínimo de la tabla de contadores: una fila por clave y día. */
function fakeAdmin() {
  const rows = new Map<string, number>();
  let key = "";
  const q: any = {
    select: () => q,
    eq: (col: string, v: string) => { if (col === "ip_hash") key = v; return q; },
    maybeSingle: () => Promise.resolve({ data: rows.has(key) ? { count: rows.get(key) } : null }),
    upsert: (r: any) => { rows.set(r.ip_hash, r.count); return Promise.resolve({}); },
    delete: () => ({ lt: () => Promise.resolve({}) }),
  };
  return { from: () => q, rows };
}

Deno.test("el tope diario total corta al llegar al máximo, sin importar la IP", async () => {
  const admin = fakeAdmin();
  assertEquals(await dailyGlobalLimitExceeded(admin, "advisor", 2), false);
  assertEquals(await dailyGlobalLimitExceeded(admin, "advisor", 2), false);
  assertEquals(await dailyGlobalLimitExceeded(admin, "advisor", 2), true);
  assertEquals(admin.rows.get("advisor:global"), 2);
});
