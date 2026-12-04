import { useEffect, useRef } from 'react'
import * as Location from 'expo-location'
import { startLiveShare, updateLiveShare, stopLiveShare, liveLink, setLiveRoute, setOffRoute, type LiveShare } from './live'
import { mapsLink } from './sos'

export interface Fix { lat: number; lon: number; accuracy: number | null; at: number }

/**
 * Starts a live share (if Supabase is set up) and keeps the dot moving while the screen is open.
 * `onFix` gets every GPS fix (SafeWalk uses it for the map, off-route and arrival checks) — even when
 * Supabase isn't configured, so tracking still works offline.
 * Returns a link for the SMS: live page if possible, otherwise a one-off Google Maps link.
 */
export function useLiveShare(kind: 'sos' | 'safewalk', onFix?: (f: Fix) => void) {
  const share = useRef<LiveShare | null>(null)
  const watch = useRef<Location.LocationSubscription | null>(null)
  const cb = useRef(onFix)
  cb.current = onFix
  const lastSent = useRef(0)

  async function start(lat: number, lon: number, etaMinutes?: number): Promise<{ link: string; live: boolean }> {
    share.current = await startLiveShare(kind, lat, lon, etaMinutes)
    try {
      watch.current = await Location.watchPositionAsync(
        { accuracy: Location.Accuracy.High, timeInterval: 5_000, distanceInterval: 8 },
        (p) => {
          const f = { lat: p.coords.latitude, lon: p.coords.longitude, accuracy: p.coords.accuracy ?? null, at: Date.now() }
          cb.current?.(f)
          // Server updates every ~15 s is plenty for family and kind to the free tier.
          if (share.current && f.at - lastSent.current >= 14_000) {
            lastSent.current = f.at
            updateLiveShare(share.current, f.lat, f.lon, f.accuracy)
          }
        },
      )
    } catch { /* permission denied → link still shows the first position */ }
    if (!share.current) return { link: mapsLink(lat, lon), live: false }
    return { link: liveLink(share.current.token), live: true }
  }

  async function route(line: [number, number][], dest: { lat: number; lon: number; name: string }) {
    if (share.current) await setLiveRoute(share.current, line, dest)
  }

  async function offRoute(off: boolean) {
    if (share.current) await setOffRoute(share.current, off)
  }

  async function stop() {
    watch.current?.remove()
    watch.current = null
    if (share.current) await stopLiveShare(share.current)
    share.current = null
  }

  // Leaving the screen stops the GPS watch (the share itself stays until "I'm safe" or 6 h expiry).
  useEffect(() => () => { watch.current?.remove() }, [])

  return { start, stop, route, offRoute }
}
