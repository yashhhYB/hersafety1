// SOS logic — pure functions (tested) + phone actions.
import * as SMS from 'expo-sms'
import * as Location from 'expo-location'
import { Linking, Share } from 'react-native'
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

/** Sample point (central Pune) for previews. Never a real position. */
export const EXAMPLE_COORDS = { lat: 18.5204, lon: 73.8567 } as const

/** The exact SOS text a contact would get, marked EXAMPLE so nobody mistakes a preview for a real alert. */
export function exampleSosMessage(): string {
  return `EXAMPLE — ${buildSosMessage(EXAMPLE_COORDS.lat, EXAMPLE_COORDS.lon)}`
}

/**
 * "Tell them" invite for a Safety Circle contact: the (translated) explanation, then the privacy
 * page so they can check what the app does. No link is added when none is configured.
 */
export function buildInviteMessage(body: string, privacyLabel: string, privacyUrl?: string | null): string {
  const url = (privacyUrl ?? '').trim()
  return url ? `${body.trim()} ${privacyLabel.trim()} ${url}` : body.trim()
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

/**
 * What a composer result means for a recipient. Android always answers 'unknown' (it cannot tell),
 * so "the user came back from the composer" is our honest definition of sent; only an explicit
 * cancel (iOS) counts as not sent.
 */
export function composerOutcome(result: 'sent' | 'cancelled' | 'unknown'): 'sent' | 'failed' {
  return result === 'cancelled' ? 'failed' : 'sent'
}

/**
 * Opens the SMS composer for these numbers and resolves when the user is back in the app.
 * 'unavailable' = no SMS on this device (tablet, web) — the caller falls back to the share link.
 * Uses the composer only: HerSafety never asks for SEND_SMS.
 */
export async function openSmsComposer(numbers: string[], message: string): Promise<'sent' | 'failed' | 'unavailable'> {
  try {
    if (!numbers.length || !(await SMS.isAvailableAsync())) return 'unavailable'
    const { result } = await SMS.sendSMSAsync(numbers, message)
    return composerOutcome(result)
  } catch { return 'unavailable' }
}

/** No SMS or no circle: hand the message to WhatsApp, or any app through the share sheet. Never throws. */
export async function shareSosMessage(message: string): Promise<boolean> {
  try { await Linking.openURL(`https://wa.me/?text=${encodeURIComponent(message)}`); return true } catch { /* no browser / WhatsApp */ }
  try { await Share.share({ message }); return true } catch { return false }
}

export const call = (number: string) => Linking.openURL(`tel:${number}`)
