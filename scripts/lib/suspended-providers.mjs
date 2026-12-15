// Proveedores suspendidos del sitio público. Lee la misma lista que la app
// (src/config/suspendedProviders.json): una sola fuente para scripts y páginas.
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const file = join(dirname(fileURLToPath(import.meta.url)), '../../src/config/suspendedProviders.json');
const data = JSON.parse(readFileSync(file, 'utf8'));

export const SUSPENDED_SLUGS = new Set((data.slugs || []).map((s) => String(s).toLowerCase()));

export const SUSPENDED_DOMAINS = new Set((data.domains || []).map((d) => String(d).toLowerCase()));

export const isSuspended = (slug) => SUSPENDED_SLUGS.has(String(slug || '').toLowerCase());

/** ¿El dominio (p. ej. «ejemplo.cl») es de un proveedor suspendido? */
export const isSuspendedDomain = (domain) => SUSPENDED_DOMAINS.has(String(domain || '').toLowerCase());

const MENTION_TERMS = [...(data.names || []), ...(data.domains || []), ...(data.groups || []), ...(data.groupDomains || [])];

// ── Menciones en textos de OTROS proveedores ────────────────────────────────
// Un proveedor suspendido (o su grupo) tampoco debe nombrarse en el grupo
// corporativo, la descripción ni las fuentes de otra fila. Se limpia al leer,
// sin tocar la base: quitar el término de la lista lo revierte.
const escapeRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const MENTION_RE = MENTION_TERMS.length
  ? new RegExp(`(^|[^A-Za-z0-9-])(?:${MENTION_TERMS.map(escapeRe).join('|')})(?![A-Za-z0-9-])`, 'i')
  : null;

/** ¿El texto nombra a un proveedor suspendido o a su grupo? */
export const mentionsSuspended = (text) =>
  !!text && !!MENTION_RE && MENTION_RE.test(text);

/** Quita las oraciones que nombran a un suspendido; null si no queda nada. */
const keepCleanSentences = (text) => {
  const parts = text.split(/([.!?]+\s+)/);
  let out = '';
  for (let i = 0; i < parts.length; i += 2) {
    const sentence = parts[i] + (parts[i + 1] ?? '');
    if (!mentionsSuspended(sentence)) out += sentence;
  }
  return out.trim() || null;
};

/** Fuentes: quita los enlaces («a | b | c») y las oraciones que los nombran. */
const cleanSources = (text) => {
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
export const redactSuspendedMentions = (row) => {
  if (!row || typeof row !== 'object' || !MENTION_RE) return row;
  const r = row;
  const patch = {};
  for (const k of ['corporate_group', 'description_editorial']) {
    if (typeof r[k] === 'string' && mentionsSuspended(r[k])) patch[k] = null;
  }
  if (typeof r.description === 'string' && mentionsSuspended(r.description)) patch.description = keepCleanSentences(r.description);
  if (typeof r.fuentes === 'string' && mentionsSuspended(r.fuentes)) patch.fuentes = cleanSources(r.fuentes);
  return Object.keys(patch).length ? { ...r, ...patch } : row;
};

export const redactSuspendedRows = (rows) =>
  (rows ?? []).map(redactSuspendedMentions);

/** Quita filas ({ slug }) o slugs sueltos suspendidos y limpia las menciones en las filas que quedan. */
export const withoutSuspended = (rows) =>
  (rows || [])
    .filter((r) => !isSuspended(typeof r === 'string' ? r : r?.slug))
    .map((r) => (typeof r === 'string' ? r : redactSuspendedMentions(r)));
