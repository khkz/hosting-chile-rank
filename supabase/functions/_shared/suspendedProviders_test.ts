import { assertEquals } from "https://deno.land/std@0.224.0/assert/mod.ts";
import {
  isSuspendedProvider,
  redactSuspendedMentions,
  SUSPENDED_MENTION_TERMS,
  SUSPENDED_PROVIDER_SLUGS,
  withoutSuspended,
} from "./suspendedProviders.ts";

Deno.test("el espejo coincide con src/config/suspendedProviders.json", async () => {
  const url = new URL("../../../src/config/suspendedProviders.json", import.meta.url);
  const data = JSON.parse(await Deno.readTextFile(url));
  assertEquals([...SUSPENDED_PROVIDER_SLUGS].sort(), [...data.slugs].sort());
  assertEquals(
    [...SUSPENDED_MENTION_TERMS].sort(),
    [...data.names, ...data.domains, ...data.groups, ...data.groupDomains].sort(),
  );
});

Deno.test("hostingcl, hosting-cl, dominiohosting y tecreamos quedan fuera; el resto se conserva", () => {
  assertEquals(isSuspendedProvider("hostingcl"), true);
  assertEquals(isSuspendedProvider("hosting-cl"), true);
  assertEquals(isSuspendedProvider("dominiohosting"), true);
  assertEquals(isSuspendedProvider("tecreamos"), true);
  assertEquals(isSuspendedProvider("1hosting-cl"), false);
  assertEquals(isSuspendedProvider("dominioschile"), false);
  assertEquals(isSuspendedProvider("planetahosting"), false);
  assertEquals(
    withoutSuspended([{ slug: "hostingcl" }, { slug: "dominiohosting" }, { slug: "tecreamos" }, { slug: "planetahosting" }, { slug: "hosting-cl" }]).map((r) => r.slug),
    ["planetahosting"],
  );
});

Deno.test("las menciones a un suspendido o a su grupo se quitan de otras filas", () => {
  const row = redactSuspendedMentions({
    slug: "planetahosting",
    corporate_group: "Grupo Hosting",
    description: "Proveedor chileno del Grupo Hosting (grupohosting.cl). Ofrece planes de hosting compartido.",
    description_editorial: "Integrado al mismo grupo de Hosting.cl y otras marcas. Conviene contrastar.",
    fuentes: "https://www.planetahosting.cl/ | https://grupohosting.cl/ | https://www.hosting.cl/x\nNota: revisado contra planetahosting.cl.",
  });
  assertEquals(row.corporate_group, null);
  assertEquals(row.description, "Ofrece planes de hosting compartido.");
  assertEquals(row.description_editorial, null);
  assertEquals(row.fuentes, "https://www.planetahosting.cl/\nNota: revisado contra planetahosting.cl.");
  // Otros grupos y dominios parecidos no se tocan.
  const other = { corporate_group: "Grupo HostingNet", description: "Sitio de ecohosting.cl y 1hosting.cl." };
  assertEquals(redactSuspendedMentions(other), other);
});
