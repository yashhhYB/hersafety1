// Live location sharing (SOS + SafeWalk) through Supabase RPC functions — see supabase/migrations.
// No accounts: the phone keeps a private `secret`; family get a link with the public `token`.
// If Supabase isn't configured or there's no internet, callers fall back to a plain Google Maps link.

const URL = process.env.EXPO_PUBLIC_SUPABASE_URL
const ANON = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY
const LIVE_PAGE = process.env.EXPO_PUBLIC_LIVE_PAGE_URL // e.g. https://<you>.github.io/hersafety/live/

export interface LiveShare { token: string; secret: string }

export const liveConfigured = () => Boolean(URL && ANON && LIVE_PAGE)

/** Family link. Works for a folder URL (…/live/) and for a file URL (…/live/index.html). */
export function liveLink(token: string, page = LIVE_PAGE ?? ''): string {
  const base = page.endsWith('/') || /\.html?$/i.test(page) ? page : `${page}/`
  return `${base}?t=${encodeURIComponent(token)}`
}

async function rpc<T>(fn: string, args: Record<string, unknown>): Promise<T> {
  const r = await fetch(`${URL}/rest/v1/rpc/${fn}`, {
    method: 'POST',
    headers: { apikey: ANON!, Authorization: `Bearer ${ANON}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(args),
  })
  if (!r.ok) throw new Error(`${fn} ${r.status}`)
  return (await r.json()) as T
}

export async function startLiveShare(kind: 'sos' | 'safewalk', lat: number, lon: number, etaMinutes?: number): Promise<LiveShare | null> {
  if (!liveConfigured()) return null
  try {
    const rows = await rpc<LiveShare[]>('start_live_share', { p_kind: kind, p_lat: lat, p_lon: lon, p_eta_minutes: etaMinutes ?? null })
    return rows[0] ?? null
  } catch { return null }
}

export async function updateLiveShare(s: LiveShare, lat: number, lon: number, accuracy?: number | null) {
  try { await rpc<boolean>('update_live_share', { p_token: s.token, p_secret: s.secret, p_lat: lat, p_lon: lon, p_accuracy: accuracy ?? null }) } catch { /* retry next tick */ }
}

export async function stopLiveShare(s: LiveShare) {
  try { await rpc<boolean>('stop_live_share', { p_token: s.token, p_secret: s.secret }) } catch { /* expires anyway in 6 h */ }
}

/** Sends the chosen walking route + destination so family see the planned line on the live page (≤ 400 points). */
export async function setLiveRoute(s: LiveShare, route: [number, number][], dest: { lat: number; lon: number; name: string }) {
  try {
    await rpc<boolean>('set_live_route', {
      p_token: s.token, p_secret: s.secret,
      p_route: route.slice(0, 400).map(([la, lo]) => [Number(la.toFixed(5)), Number(lo.toFixed(5))]),
      p_dest_lat: dest.lat, p_dest_lon: dest.lon, p_dest_name: dest.name.slice(0, 120),
    })
  } catch { /* the live dot still works without the line */ }
}

/** Shows / clears the "she left the planned route" banner on the family page. */
export async function setOffRoute(s: LiveShare, off: boolean) {
  try { await rpc<boolean>('set_off_route', { p_token: s.token, p_secret: s.secret, p_off: off }) } catch { /* next fix retries */ }
}
