import { assertEquals } from "https://deno.land/std@0.224.0/assert/mod.ts";
import { subscriptionIsLive } from "./subscription.ts";

const now = Date.parse("2026-12-06T00:00:00Z");
const base = { current_period_end: null, trial_ends_at: null };

Deno.test("un plan cancelado, pausado o impago no puede lanzar auditorías", () => {
  for (const status of ["canceled", "paused", "past_due"]) {
    assertEquals(subscriptionIsLive({ ...base, status }, now), false, status);
  }
  assertEquals(subscriptionIsLive(null, now), false);
});

Deno.test("un plan activo o en prueba vigente sí puede", () => {
  assertEquals(subscriptionIsLive({ ...base, status: "active", current_period_end: "2027-01-01T00:00:00Z" }, now), true);
  assertEquals(subscriptionIsLive({ ...base, status: "trialing", trial_ends_at: "2026-12-20T00:00:00Z" }, now), true);
});

Deno.test("un plan activo o en prueba ya vencido no puede", () => {
  assertEquals(subscriptionIsLive({ ...base, status: "active", current_period_end: "2026-11-01T00:00:00Z" }, now), false);
  assertEquals(subscriptionIsLive({ ...base, status: "trialing", trial_ends_at: "2026-12-01T00:00:00Z" }, now), false);
});
