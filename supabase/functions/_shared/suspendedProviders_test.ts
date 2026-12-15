import { assertEquals } from "https://deno.land/std@0.224.0/assert/mod.ts";
import { isSuspendedProvider, SUSPENDED_PROVIDER_SLUGS, withoutSuspended } from "./suspendedProviders.ts";

Deno.test("el espejo coincide con src/config/suspendedProviders.json", async () => {
  const url = new URL("../../../src/config/suspendedProviders.json", import.meta.url);
  const data = JSON.parse(await Deno.readTextFile(url));
  assertEquals([...SUSPENDED_PROVIDER_SLUGS].sort(), [...data.slugs].sort());
});

Deno.test("hostingcl, hosting-cl y dominiohosting quedan fuera; el resto se conserva", () => {
  assertEquals(isSuspendedProvider("hostingcl"), true);
  assertEquals(isSuspendedProvider("hosting-cl"), true);
  assertEquals(isSuspendedProvider("dominiohosting"), true);
  assertEquals(isSuspendedProvider("1hosting-cl"), false);
  assertEquals(isSuspendedProvider("dominioschile"), false);
  assertEquals(isSuspendedProvider("planetahosting"), false);
  assertEquals(
    withoutSuspended([{ slug: "hostingcl" }, { slug: "dominiohosting" }, { slug: "planetahosting" }, { slug: "hosting-cl" }]).map((r) => r.slug),
    ["planetahosting"],
  );
});
