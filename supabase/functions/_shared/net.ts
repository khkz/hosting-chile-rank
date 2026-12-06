// Validación de destinos de red para edge functions que consultan sitios externos.
// Evita que una URL o dominio controlado por un tercero apunte a redes internas.

const BLOCKED_SUFFIXES = [
  "localhost", "local", "localdomain", "internal", "intranet", "lan", "home",
  "corp", "test", "example", "invalid", "onion", "arpa",
];

/** Devuelve el dominio en minúsculas y sin esquema/ruta, o null si no es un nombre público válido. */
export function normalizeDomain(input: unknown, opts: { keepWww?: boolean } = {}): string | null {
  if (typeof input !== "string") return null;
  let d = input.trim().toLowerCase().replace(/^https?:\/\//, "");
  if (!opts.keepWww) d = d.replace(/^www\./, "");
  d = d.replace(/[/?#].*$/, "").replace(/\.$/, "");
  if (d.length < 4 || d.length > 253) return null;
  // Etiquetas DNS válidas y TLD alfabético: descarta IPs, puertos, espacios y saltos de línea.
  if (!/^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,24}$/.test(d)) return null;
  if (BLOCKED_SUFFIXES.some((s) => d === s || d.endsWith("." + s))) return null;
  return d;
}

function isPrivateIpv4(ip: string): boolean {
  const p = ip.split(".").map(Number);
  if (p.length !== 4 || p.some((n) => !Number.isInteger(n) || n < 0 || n > 255)) return true;
  const [a, b] = p;
  return (
    a === 0 || a === 10 || a === 127 || a >= 224 ||
    (a === 100 && b >= 64 && b <= 127) ||
    (a === 169 && b === 254) ||
    (a === 172 && b >= 16 && b <= 31) ||
    (a === 192 && b === 168) ||
    (a === 192 && b === 0) ||
    (a === 198 && (b === 18 || b === 19))
  );
}

/** true si la IP es loopback, privada, de enlace local, reservada o no se puede interpretar. */
export function isPrivateIp(ip: string): boolean {
  const v = ip.trim().toLowerCase();
  if (!v.includes(":")) return isPrivateIpv4(v);
  const mapped = /(\d+\.\d+\.\d+\.\d+)$/.exec(v);
  if (mapped) return isPrivateIpv4(mapped[1]);
  if (v === "::" || v === "::1") return true;
  if (/^f[cd]/.test(v)) return true; // fc00::/7
  if (/^fe[89ab]/.test(v)) return true; // fe80::/10
  if (v.startsWith("ff")) return true; // multicast
  if (v.startsWith("64:ff9b:") || v.startsWith("2001:db8:") || v.startsWith("::ffff:")) return true;
  return false;
}

/** Lanza si el host no es un dominio público o resuelve a una dirección interna. */
export async function assertPublicHost(host: string): Promise<string> {
  const domain = normalizeDomain(host, { keepWww: true });
  if (!domain) throw new Error("destino_no_permitido");
  const ips: string[] = [];
  for (const type of ["A", "AAAA"] as const) {
    try {
      ips.push(...(await Deno.resolveDns(domain, type)));
    } catch { /* sin registros de este tipo */ }
  }
  if (ips.length === 0 || ips.some(isPrivateIp)) throw new Error("destino_no_permitido");
  return domain;
}

/** Valida una URL http(s) pública en puerto estándar y sin credenciales. */
export async function assertPublicUrl(raw: unknown): Promise<URL> {
  let u: URL;
  try {
    u = new URL(String(raw));
  } catch {
    throw new Error("destino_no_permitido");
  }
  if (u.protocol !== "https:" && u.protocol !== "http:") throw new Error("destino_no_permitido");
  if (u.username || u.password || u.port) throw new Error("destino_no_permitido");
  await assertPublicHost(u.hostname);
  return u;
}

/**
 * fetch que solo llega a destinos públicos: valida la URL inicial y cada
 * redirección (seguidas a mano) antes de conectarse.
 */
export async function safePublicFetch(
  raw: string,
  init: RequestInit & { timeoutMs?: number } = {},
  maxRedirects = 4,
): Promise<Response> {
  const { timeoutMs, ...rest } = init;
  const controller = timeoutMs ? new AbortController() : null;
  const timer = controller ? setTimeout(() => controller.abort(), timeoutMs) : null;
  try {
    let current = raw;
    for (let hop = 0; hop <= maxRedirects; hop++) {
      const url = await assertPublicUrl(current);
      const res = await fetch(url, {
        ...rest,
        redirect: "manual",
        signal: controller?.signal ?? rest.signal,
      });
      const location = res.headers.get("location");
      if (res.status >= 300 && res.status < 400 && location) {
        try { await res.body?.cancel(); } catch { /* sin cuerpo */ }
        current = new URL(location, url).toString();
        continue;
      }
      return res;
    }
    throw new Error("demasiadas_redirecciones");
  } finally {
    if (timer) clearTimeout(timer);
  }
}
