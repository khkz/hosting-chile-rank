// Espejo de src/config/suspendedProviders.json (las edge functions no pueden
// importar desde src/). suspendedProviders_test.ts falla si se desincroniza.
export const SUSPENDED_PROVIDER_SLUGS: readonly string[] = ["hostingcl", "hosting-cl", "dominiohosting", "tecreamos"];
export const SUSPENDED_MENTION_TERMS: readonly string[] = [
  "Hosting.cl", "DominioHosting", "TecReamos", "hosting.cl", "dominiohosting.cl", "tecreamos.cl",
  "Grupo Hosting", "Grupo Casamayor", "grupohosting.cl",
];
const MENTION_TERMS = SUSPENDED_MENTION_TERMS;

const set = new Set(SUSPENDED_PROVIDER_SLUGS);

export const isSuspendedProvider = (slug?: string | null): boolean =>
  !!slug && set.has(String(slug).toLowerCase());

// ── Menciones en textos de OTROS proveedores ────────────────────────────────
// Un proveedor suspendido (o su grupo) tampoco debe nombrarse en el grupo
// corporativo, la descripción ni las fuentes de otra fila. Se limpia al leer,
// sin tocar la base: quitar el término de la lista lo revierte.
const escapeRe = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const MENTION_RE: RegExp | null = MENTION_TERMS.length
  ? new RegExp(`(^|[^A-Za-z0-9-])(?:${MENTION_TERMS.map(escapeRe).join('|')})(?![A-Za-z0-9-])`, 'i')
  : null;

/** ¿El texto nombra a un proveedor suspendido o a su grupo? */
export const mentionsSuspended = (text?: string | null): boolean =>
  !!text && !!MENTION_RE && MENTION_RE.test(text);

/** Quita las oraciones que nombran a un suspendido; null si no queda nada. */
const keepCleanSentences = (text: string): string | null => {
  const parts = text.split(/([.!?]+\s+)/);
  let out = '';
  for (let i = 0; i < parts.length; i += 2) {
    const sentence = parts[i] + (parts[i + 1] ?? '');
    if (!mentionsSuspended(sentence)) out += sentence;
  }
  return out.trim() || null;
};

/** Fuentes: quita los enlaces («a | b | c») y las oraciones que los nombran. */
const cleanSources = (text: string): string | null => {
  const lines = text.split('\n').map((line) => {
    if (!mentionsSuspended(line)) return line;
    if (line.includes(' | ')) return line.split(' | ').filter((t) => !mentionsSuspended(t)).join(' | ');
    return keepCleanSentences(line) ?? '';
  });
  return lines.join('\n').trim() || null;
};

/**
 * Devuelve la fila sin menciones a proveedores suspendidos: el grupo y la
 * descripción editorial se vacían si los nombran; de la descripción y de las
 * fuentes solo se quitan las oraciones o enlaces que los nombran.
 */
export const redactSuspendedMentions = <T,>(row: T): T => {
  if (!row || typeof row !== 'object' || !MENTION_RE) return row;
  const r = row as Record<string, unknown>;
  const patch: Record<string, unknown> = {};
  for (const k of ['corporate_group', 'description_editorial']) {
    if (typeof r[k] === 'string' && mentionsSuspended(r[k] as string)) patch[k] = null;
  }
  if (typeof r.description === 'string' && mentionsSuspended(r.description)) patch.description = keepCleanSentences(r.description);
  if (typeof r.fuentes === 'string' && mentionsSuspended(r.fuentes)) patch.fuentes = cleanSources(r.fuentes);
  return Object.keys(patch).length ? ({ ...r, ...patch } as T) : row;
};

export const redactSuspendedRows = <T,>(rows: T[] | null | undefined): T[] =>
  (rows ?? []).map(redactSuspendedMentions);

/** Quita las filas suspendidas y limpia las menciones en las que quedan. */
export const withoutSuspended = <T extends { slug?: string | null }>(rows: T[] | null | undefined): T[] =>
  (rows ?? []).filter((r) => !isSuspendedProvider(r?.slug ?? null)).map(redactSuspendedMentions);
