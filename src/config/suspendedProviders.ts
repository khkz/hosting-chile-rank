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
