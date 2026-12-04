// SafeWalk timing logic — pure and property-tested.
export type WalkState = 'walking' | 'checkin' | 'alert'

/**
 * deadline: when she should have arrived (ms). graceMs: how long the "Are you OK?" prompt waits.
 * Before the deadline → walking. During the grace period → checkin. After → alert (send SOS).
 */
export function walkState(now: number, deadline: number, graceMs = 60_000): WalkState {
  if (now < deadline) return 'walking'
  if (now < deadline + graceMs) return 'checkin'
  return 'alert'
}

export function secondsLeft(now: number, until: number): number {
  return Math.max(0, Math.ceil((until - now) / 1000))
}

export function formatMmSs(totalSeconds: number): string {
  const s = Math.max(0, Math.floor(totalSeconds))
  return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`
}

export function buildWalkStartMessage(minutes: number, link: string | null, dest?: string | null): string {
  const where = link ? ` Live location: ${link}` : ''
  const to = dest ? ` to ${dest}` : ' home'
  return `I'm walking${to} with HerSafety SafeWalk — should arrive in about ${minutes} min. If I don't check in, the app will alert you.${where}`
}
