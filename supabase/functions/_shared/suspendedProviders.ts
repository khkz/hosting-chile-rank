// Espejo de src/config/suspendedProviders.json (las edge functions no pueden
// importar desde src/). suspendedProviders_test.ts falla si se desincroniza.
export const SUSPENDED_PROVIDER_SLUGS: readonly string[] = ["hostingcl", "hosting-cl", "dominiohosting"];

const set = new Set(SUSPENDED_PROVIDER_SLUGS);

export const isSuspendedProvider = (slug?: string | null): boolean =>
  !!slug && set.has(String(slug).toLowerCase());

export const withoutSuspended = <T extends { slug?: string | null }>(rows: T[] | null | undefined): T[] =>
  (rows ?? []).filter((r) => !isSuspendedProvider(r?.slug ?? null));
