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

/** Quita filas ({ slug }) o slugs sueltos que estén suspendidos. */
export const withoutSuspended = (rows) =>
  (rows || []).filter((r) => !isSuspended(typeof r === 'string' ? r : r?.slug));
