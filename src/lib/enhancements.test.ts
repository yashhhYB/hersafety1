import { describe, it, expect, vi } from 'vitest'
import fc from 'fast-check'
vi.mock('expo-sms', () => ({}))
vi.mock('expo-location', () => ({}))
vi.mock('expo-speech', () => ({ speak: vi.fn(), stop: vi.fn() }))
vi.mock('react-native', () => ({ Linking: {}, Vibration: { vibrate: vi.fn(), cancel: vi.fn() } }))
const { toPlaces, cacheKey, OVERPASS_MIRRORS } = await import('./nearby')
const { withTimeout } = await import('./sos')
const { backupTimes } = await import('./safewalkNotify')
const { ALARM_TEXT, VIBRATION_PATTERN } = await import('./alarm')
const { LANGS } = await import('./i18n')

describe('nearby help', () => {
  const here = { lat: 18.52, lon: 73.85 }
  const els: Parameters<typeof toPlaces>[0] = [
    { id: 1, lat: 18.53, lon: 73.85, tags: { amenity: 'hospital', name: 'Sassoon', phone: '020 1234;020 5678' } },
    { id: 2, lat: 18.521, lon: 73.851, tags: { amenity: 'police', name: 'Shivajinagar PS' } },
    { id: 3, center: { lat: 18.521, lon: 73.851 }, tags: { amenity: 'police', name: 'Shivajinagar PS' } }, // same place as way
    { id: 4, lat: 18.6, lon: 73.9, tags: { amenity: 'bank', name: 'Not help' } },
    { id: 5, tags: { amenity: 'pharmacy' } }, // no coordinates
  ]
  it('keeps only help places, removes duplicates, sorts by distance, cleans phone', () => {
    const p = toPlaces(els, here.lat, here.lon)
    expect(p.map((x) => x.id)).toEqual([2, 1])
    expect(p[1].phone).toBe('020 1234')
  })
  it('results are always sorted nearest first (property)', () => {
    fc.assert(fc.property(fc.array(fc.record({ id: fc.integer(), lat: fc.double({ min: 18, max: 19, noNaN: true }), lon: fc.double({ min: 73, max: 74, noNaN: true }), tags: fc.constant({ amenity: 'hospital' }) }), { maxLength: 50 }), (arr) => {
      const p = toPlaces(arr, here.lat, here.lon)
      return p.every((x, i) => i === 0 || p[i - 1].distanceM <= x.distanceM)
    }))
  })
  it('cache key groups nearby positions (~1 km) together', () => {
    expect(cacheKey(18.5204, 73.8567)).toBe(cacheKey(18.5221, 73.8592))
    expect(cacheKey(18.5204, 73.8567)).not.toBe(cacheKey(18.56, 73.8567))
  })
  it('has more than one free map server to fall back on', () => {
    expect(OVERPASS_MIRRORS.length).toBeGreaterThanOrEqual(3)
    expect(OVERPASS_MIRRORS.every((u) => u.startsWith('https://'))).toBe(true)
  })
})

describe('fast SOS location', () => {
  it('returns the value when it is quick', async () => {
    expect(await withTimeout(Promise.resolve(5), 100, 0)).toBe(5)
  })
  it('gives up and returns the fallback when GPS is slow', async () => {
    vi.useFakeTimers()
    const slow = new Promise<number>((r) => setTimeout(() => r(5), 30_000))
    const p = withTimeout(slow, 6000, -1)
    vi.advanceTimersByTime(6001)
    expect(await p).toBe(-1)
    vi.useRealTimers()
  })
  it('never throws when GPS fails', async () => {
    expect(await withTimeout(Promise.reject(new Error('no gps')), 100, null)).toBeNull()
  })
})

describe('SafeWalk backup notifications', () => {
  it('first at arrival time, then when the grace period ends (property)', () => {
    fc.assert(fc.property(fc.integer({ min: 1e12, max: 2e12 }), fc.integer({ min: 1000, max: 600_000 }), (deadline, grace) => {
      const t = backupTimes(deadline, grace)
      return t.due.getTime() === deadline && t.last.getTime() === deadline + grace && t.last > t.due
    }))
  })
})

describe('loud alarm', () => {
  it('can shout for help in every app language', () => {
    for (const l of LANGS) expect(ALARM_TEXT[l.code]?.text.length).toBeGreaterThan(5)
  })
  it('vibration pattern is strong (long pulses)', () => {
    expect(Math.max(...VIBRATION_PATTERN)).toBeGreaterThanOrEqual(800)
  })
})
