// SOS logic — pure functions (tested) + phone actions.
import * as SMS from 'expo-sms'
import * as Location from 'expo-location'
import { Linking } from 'react-native'
import type { Contact } from './storage'

export function mapsLink(lat: number, lon: number) {
  return `https://maps.google.com/?q=${lat.toFixed(6)},${lon.toFixed(6)}`
}

export interface SosMessageOptions {
  /** Adds a line responders need to know first (e.g. pregnant — tell the ambulance/hospital). */
  pregnant?: boolean
  /** Weeks of pregnancy, if known — helps the hospital prepare. */
  weeks?: number | null
  /** Marks a rehearsal so nobody panics. */
  test?: boolean
}

export function buildSosMessage(lat: number | null, lon: number | null, liveUrl?: string | null, opts: SosMessageOptions = {}): string {
  const where = liveUrl
    ? `Track me live: ${liveUrl}`
    : lat != null && lon != null ? `My location: ${mapsLink(lat, lon)}` : 'Location unavailable — please call me.'
  const preg = opts.pregnant ? ` I am pregnant${opts.weeks ? ` (${opts.weeks} weeks)` : ''} — tell any ambulance or hospital.` : ''
  const head = opts.test ? 'TEST from HerSafety (not a real emergency, I am practising).' : 'SOS from HerSafety. I need help now.'
  return `${head}${preg} ${where} If you can't reach me, call 112.`
}

/**
 * Shake detector: returns true when `count` strong shakes happen within `windowMs`.
 * Feed it accelerometer magnitudes (in g). Pure + testable.
 */
export function createShakeDetector(threshold = 2.4, count = 3, windowMs = 1500, gapMs = 250) {
  let hits: number[] = []
  return (magnitude: number, now: number): boolean => {
    if (magnitude < threshold) return false
    if (hits.length && now - hits[hits.length - 1] < gapMs) return false // same shake
    hits = [...hits.filter((t) => now - t <= windowMs), now]
    if (hits.length >= count) { hits = []; return true }
    return false
  }
}

/** Resolves with the promise's value, or `fallback` if it takes longer than `ms` (never rejects). */
export function withTimeout<T>(p: Promise<T>, ms: number, fallback: T): Promise<T> {
  return new Promise((resolve) => {
    const t = setTimeout(() => resolve(fallback), ms)
    p.then((v) => { clearTimeout(t); resolve(v) }, () => { clearTimeout(t); resolve(fallback) })
  })
}

type Pos = { lat: number; lon: number; accuracy?: number | null; fresh: boolean }

/**
 * Fast location for emergencies: a fresh GPS fix if it arrives within `ms` (6 s by default),
 * otherwise the phone's last known position (usually instant). Indoors a precise fix can take
 * 20–30 s — an SOS must not wait that long. Live sharing keeps improving the position afterwards.
 */
export async function currentPosition(ms = 6000): Promise<Pos | null> {
  try {
    const perm = await Location.requestForegroundPermissionsAsync()
    if (!perm.granted) return null
  } catch { return null }
  const lastP = Location.getLastKnownPositionAsync({ maxAge: 10 * 60_000 }).catch(() => null)
  const freshP = Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced }).catch(() => null)
  const fresh = await withTimeout(freshP, ms, null)
  if (fresh) return { lat: fresh.coords.latitude, lon: fresh.coords.longitude, accuracy: fresh.coords.accuracy, fresh: true }
  const last = await withTimeout(lastP, 1500, null)
  return last ? { lat: last.coords.latitude, lon: last.coords.longitude, accuracy: last.coords.accuracy, fresh: false } : null
}

/** Opens the SMS app pre-filled for every Safety Circle contact (works without internet). */
export async function alertCircle(contacts: Contact[], message: string) {
  const numbers = contacts.map((c) => c.phone).filter(Boolean)
  if (numbers.length && (await SMS.isAvailableAsync())) {
    await SMS.sendSMSAsync(numbers, message)
    return 'sms'
  }
  await Linking.openURL(`https://wa.me/?text=${encodeURIComponent(message)}`)
  return 'whatsapp'
}

export const call = (number: string) => Linking.openURL(`tel:${number}`)
