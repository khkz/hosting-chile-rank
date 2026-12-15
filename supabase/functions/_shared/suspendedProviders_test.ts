import { assertEquals } from "https://deno.land/std@0.224.0/assert/mod.ts";
import { isSuspendedProvider, SUSPENDED_PROVIDER_SLUGS, withoutSuspended } from "./suspendedProviders.ts";

Deno.test("el espejo coincide con src/config/suspendedProviders.json", async () => {
  const url = new URL("../../../src/config/suspendedProviders.json", import.meta.url);
  const data = JSON.parse(await Deno.readTextFile(url));
  assertEquals([...SUSPENDED_PROVIDER_SLUGS].sort(), [...data.slugs].sort());
});

Deno.test("dominiohosting queda fuera; el resto se conserva, incluido Hosting.cl", () => {
  assertEquals(isSuspendedProvider("dominiohosting"), true);
  assertEquals(isSuspendedProvider("DominioHosting"), true);
  assertEquals(isSuspendedProvider("hostingcl"), false);
  assertEquals(isSuspendedProvider("hosting-cl"), false);
  assertEquals(isSuspendedProvider("dominioschile"), false);
  assertEquals(isSuspendedProvider("tecreamos"), false);
  assertEquals(
    withoutSuspended([{ slug: "hostingcl" }, { slug: "dominiohosting" }, { slug: "planetahosting" }]).map((r) => r.slug),
    ["hostingcl", "planetahosting"],
  );
});
