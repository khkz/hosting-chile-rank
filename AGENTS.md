# Reglas técnicas del proyecto

- Las edge functions administrativas reutilizan `supabase/functions/_shared/security.ts`: validan JWT y rol `admin` con `service_role`, y solo los procesos internos pueden usar `x-service-secret` contra `ADMIN_SECRET_KEY`.
- Las edge functions públicas con consumo externo reutilizan el rate limit por IP de `_shared/security.ts`, para evitar controles divergentes.
- Los tokens de verificación de reclamos solo se entregan por correo y nunca aparecen en respuestas JSON.
- El ranking expone sus consultas React Query desde `src/features/ranking/index.ts`; páginas y componentes no acceden directamente a Supabase.
- Provider complaint updates must be guarded in the database: only response text is editable, response attribution is server-derived, and every other column stays protected; this prevents providers from hiding complaints while preserving admin moderation and trusted vote triggers.- Scheduled jobs authenticate to edge functions with `x-cron-secret`, generated in Vault and checked by `verify_cron_secret` inside `requireAdmin`; the secret never leaves the database, so no scheduled function is callable anonymously.
- Edge functions fetch third-party or user-supplied URLs only through `_shared/net.ts` (`normalizeDomain`, `assertPublicUrl`, `safePublicFetch`), which blocks internal addresses on every redirect hop.
- Votes, leads, contact messages and review submissions are written only by edge functions with `service_role`; the browser has no INSERT policy on those tables, so the voter identity is server-derived.
- Provider edits to `hosting_companies` and author edits to `hosting_reviews` are guarded by database triggers with a column allowlist; verification, ratings, sources, prices and moderation stay admin-only.
- Suspended providers live in one list, `src/config/suspendedProviders.json` (TS wrapper beside it, `scripts/lib/suspended-providers.mjs` for generators, mirror in `supabase/functions/_shared/suspendedProviders.ts` kept in sync by its Deno test); every public query, hardcoded provider list, generator and sitemap filters through it, so a suspension is reversible without touching the database.
