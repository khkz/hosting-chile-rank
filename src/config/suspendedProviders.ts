/**
 * Proveedores suspendidos del sitio público (reversible, sin tocar la base).
 * La lista vive en suspendedProviders.json para que la lean también los
 * scripts de generación (scripts/lib/suspended-providers.mjs). Las edge
 * functions usan el espejo supabase/functions/_shared/suspendedProviders.ts.
 * Para reactivar un proveedor: quitarlo del JSON y del espejo, y regenerar.
 */
import data from './suspendedProviders.json';

export const SUSPENDED_PROVIDER_SLUGS: readonly string[] = data.slugs.map((s) => s.toLowerCase());
export const SUSPENDED_PROVIDER_NAMES: readonly string[] = data.names;
export const SUSPENDED_PROVIDER_DOMAINS: readonly string[] = data.domains.map((d) => d.toLowerCase());
/** Nombres, dominios y grupos que no deben nombrarse en textos de otros proveedores. */
const MENTION_TERMS: readonly string[] = [...data.names, ...data.domains, ...data.groups, ...data.groupDomains];

const slugSet = new Set(SUSPENDED_PROVIDER_SLUGS);
const nameSet = new Set(SUSPENDED_PROVIDER_NAMES.map((n) => n.toLowerCase()));

export const isSuspendedProvider = (slug?: string | null): boolean =>
  !!slug && slugSet.has(String(slug).toLowerCase());

export const isSuspendedProviderName = (name?: string | null): boolean =>
  !!name && nameSet.has(String(name).trim().toLowerCase());

/** Quita de una lista las filas cuyo `slug` está suspendido. */
export const withoutSuspended = <T extends { slug?: string | null }>(rows: T[] | null | undefined): T[] =>
  (rows ?? []).filter((r) => !isSuspendedProvider(r?.slug ?? null));

/** ¿Algún lado de una pareja «a-vs-b» (o el slug o dominio suelto) está suspendido? */
export const pairHasSuspendedProvider = (pair?: string | null): boolean =>
  !!pair &&
  String(pair)
    .toLowerCase()
    .split('-vs-')
    .some((side) => slugSet.has(side) || SUSPENDED_PROVIDER_DOMAINS.includes(side));

const IN_LIST = `(${SUSPENDED_PROVIDER_SLUGS.map((s) => `"${s}"`).join(',')})`;

/**
 * Agrega a una consulta de Supabase el filtro «slug no suspendido», para que
 * los límites y conteos se calculen ya sin esos proveedores.
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any -- el constructor de consultas no tiene un tipo común
export const excludeSuspended = <Q,>(query: Q, column = 'slug'): Q =>
  SUSPENDED_PROVIDER_SLUGS.length ? (query as any).not(column, 'in', IN_LIST) : query;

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
