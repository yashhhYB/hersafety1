// Nearby Help — 100% free: OpenStreetMap data through the Overpass API. No key needed.
// Usage policy: keep requests low (cache results, don't poll). Fine for a hackathon demo.

export type PlaceKind = 'police' | 'hospital' | 'pharmacy'
export interface Place { id: number; kind: PlaceKind; name: string; lat: number; lon: number; distanceM: number; phone?: string }


export function distanceMeters(aLat: number, aLon: number, bLat: number, bLon: number): number {
  const R = 6371000
  const toRad = (d: number) => (d * Math.PI) / 180
  const dLat = toRad(bLat - aLat)
  const dLon = toRad(bLon - aLon)
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(aLat)) * Math.cos(toRad(bLat)) * Math.sin(dLon / 2) ** 2
  return 2 * R * Math.asin(Math.min(1, Math.sqrt(h)))
}

// Several free public Overpass servers: if one is busy or down, the next is tried.
// Order checked live on 4 Dec 2026: maps.mail.ru answered; overpass-api.de was in an outage; kumi and private.coffee returned DB errors.
export const OVERPASS_MIRRORS = [
  'https://maps.mail.ru/osm/tools/overpass/api/interpreter',
  'https://overpass-api.de/api/interpreter',
  'https://overpass.kumi.systems/api/interpreter',
  'https://overpass.private.coffee/api/interpreter',
]

type OsmElement = { id: number; lat?: number; lon?: number; center?: { lat: number; lon: number }; tags?: Record<string, string> }

export function overpassQuery(lat: number, lon: number, radiusM = 3000) {
  return `[out:json][timeout:20];
(
  nwr["amenity"="police"](around:${radiusM},${lat},${lon});
  nwr["amenity"="hospital"](around:${radiusM},${lat},${lon});
  nwr["amenity"="pharmacy"](around:${radiusM},${lat},${lon});
);
out center 80;`
}

/** Turns raw OSM elements into places sorted by distance (pure — tested). */
export function toPlaces(elements: OsmElement[], lat: number, lon: number): Place[] {
  const seen = new Set<string>()
  return elements
    .map((e): Place | null => {
      const pLat = e.lat ?? e.center?.lat
      const pLon = e.lon ?? e.center?.lon
      const amenity = e.tags?.amenity
      if (pLat == null || pLon == null || (amenity !== 'police' && amenity !== 'hospital' && amenity !== 'pharmacy')) return null
      const kind = amenity as PlaceKind
      return {
        id: e.id,
        kind,
        name: e.tags?.name ?? e.tags?.['name:en'] ?? (kind === 'police' ? 'Police station' : kind === 'hospital' ? 'Hospital' : 'Pharmacy'),
        lat: pLat,
        lon: pLon,
        phone: (e.tags?.phone ?? e.tags?.['contact:phone'])?.split(';')[0].trim(),
        distanceM: Math.round(distanceMeters(lat, lon, pLat, pLon)),
      }
    })
    .filter((p): p is Place => {
      if (!p) return false
      const k = `${p.kind}|${p.name.toLowerCase()}|${Math.round(p.lat * 1000)}|${Math.round(p.lon * 1000)}`
      if (seen.has(k)) return false // same place mapped as both node and building
      seen.add(k)
      return true
    })
    .sort((a, b) => a.distanceM - b.distanceM)
}

/** Cache key ≈ 1 km grid cell, so small movements reuse the saved list. */
export const cacheKey = (lat: number, lon: number) => `hs.nearby.${lat.toFixed(2)},${lon.toFixed(2)}`
const CACHE_MS = 24 * 60 * 60_000

async function fetchWithTimeout(url: string, init: RequestInit, ms: number) {
  const ctl = new AbortController()
  const t = setTimeout(() => ctl.abort(), ms)
  try { return await fetch(url, { ...init, signal: ctl.signal }) } finally { clearTimeout(t) }
}

/**
 * Police, hospitals and pharmacies within 3 km. Tries each free Overpass mirror (12 s each),
 * remembers results for 24 h, and returns the saved list when she's offline.
 */
export async function findNearby(lat: number, lon: number, radiusM = 3000): Promise<{ places: Place[]; cached: boolean }> {
  const { default: AsyncStorage } = await import('@react-native-async-storage/async-storage')
  const key = cacheKey(lat, lon)
  const saved = await AsyncStorage.getItem(key).then((r) => (r ? (JSON.parse(r) as { at: number; elements: OsmElement[] }) : null)).catch(() => null)
  if (saved && Date.now() - saved.at < 10 * 60_000) return { places: toPlaces(saved.elements, lat, lon), cached: false }

  const body = new URLSearchParams({ data: overpassQuery(lat, lon, radiusM) }).toString()
  for (const url of OVERPASS_MIRRORS) {
    try {
      const res = await fetchWithTimeout(url, { method: 'POST', body, headers: { 'Content-Type': 'application/x-www-form-urlencoded' } }, 12_000)
      if (!res.ok) continue
      const json = (await res.json()) as { elements: OsmElement[] }
      AsyncStorage.setItem(key, JSON.stringify({ at: Date.now(), elements: json.elements })).catch(() => {})
      return { places: toPlaces(json.elements, lat, lon), cached: false }
    } catch { /* try the next mirror */ }
  }
  if (saved && Date.now() - saved.at < CACHE_MS) return { places: toPlaces(saved.elements, lat, lon), cached: true }
  throw new Error('All Overpass mirrors failed')
}

// Free walking route for SafeWalk (OSRM public demo server — demo use only; swap to OpenRouteService free key for production).
export async function walkingRoute(from: [number, number], to: [number, number]) {
  const url = `https://router.project-osrm.org/route/v1/foot/${from[1]},${from[0]};${to[1]},${to[0]}?overview=full&geometries=geojson`
  const res = await fetch(url)
  if (!res.ok) throw new Error(`OSRM ${res.status}`)
  const json = await res.json()
  const r = json.routes?.[0]
  return r ? { durationS: r.duration as number, distanceM: r.distance as number, line: (r.geometry.coordinates as [number, number][]).map(([lo, la]) => [la, lo] as [number, number]) } : null
}

// Opens directions in whatever maps app the phone has (Google Maps / Apple Maps) — free, no key.
export const directionsLink = (lat: number, lon: number) => `https://www.google.com/maps/dir/?api=1&destination=${lat},${lon}&travelmode=walking`
