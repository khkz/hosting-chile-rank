// Regla de acceso de la auditoría completa: solo planes vigentes.
export interface SubscriptionState {
  status: string;
  current_period_end: string | null;
  trial_ends_at: string | null;
}

/** true solo si el plan está activo o en prueba y su periodo no ha vencido. */
export function subscriptionIsLive(sub: SubscriptionState | null | undefined, now = Date.now()): boolean {
  if (!sub) return false;
  if (sub.status === "active") {
    return !sub.current_period_end || Date.parse(sub.current_period_end) > now;
  }
  if (sub.status === "trialing") {
    return !sub.trial_ends_at || Date.parse(sub.trial_ends_at) > now;
  }
  return false;
}
