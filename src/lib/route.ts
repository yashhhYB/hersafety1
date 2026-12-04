// SafeWalk safe-route planning — 100% free services, no API keys.
//   Search:   Photon (komoot, OSM)        → Nominatim fallback
//   Routes:   OSRM foot (FOSSGIS) with alternatives  +  Valhalla pedestrian (FOSSGIS) with use_lit at night
//   Safety:   one Overpass query along the routes: main roads, lit streets, street lamps, lonely paths,
//             shops / bus stops (people around), places open late (fuel, hospital, police, fast food, ATM)
// Scoring is time-aware: at night lighting, main roads and open places weigh more; lonely paths are penalised.
// Honest limit: OpenStreetMap data, not crime data. Coverage varies; we say so when data is thin.

export type LatLon = { lat: number; lon: number }
export type Coord = [number, number] // [lat, lon]

// ---------- geometry (pure) ----------
const R = 6371000
const rad = (d: number) => (d * Math.PI) / 180

export function dist(a: Coord, b: Coord): number {
  const dLat = rad(b[0] - a[0]), dLon = rad(b[1] - a[1])
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a[0])) * Math.cos(rad(b[0])) * Math.sin(dLon / 2) ** 2
  return 2 * R * Math.asin(Math.min(1, Math.sqrt(h)))
}

export function lengthOf(line: Coord[]): number {
  let m = 0
  for (let i = 1; i < line.length; i++) m += dist(line[i - 1], line[i])
  return m
}

/** Points every `step` metres along the line (always includes first and last). */
export function samplesAlong(line: Coord[], step = 40): Coord[] {
  if (line.length === 0) return []
  const out: Coord[] = [line[0]]
  let carry = 0
  for (let i = 1; i < line.length; i++) {
    const a = line[i - 1], b = line[i]
    const seg = dist(a, b)
    if (seg === 0) continue
    let t = step - carry
    while (t <= seg) {
      const f = t / seg
      out.push([a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f])
      t += step
    }
    carry = seg - (t - step)
  }
  const last = line[line.length - 1]
  if (dist(out[out.length - 1], last) > 1) out.push(last)
  return out
}

/** Distance (m) from a point to the nearest segment of a line (local flat projection — fine for city walks). */
export function distanceToLine(p: Coord, line: Coord[]): number {
  if (line.length === 0) return Infinity
  if (line.length === 1) return dist(p, line[0])
  const kx = Math.cos(rad(p[0])) * 111320, ky = 110540
  let best = Infinity
  for (let i = 1; i < line.length; i++) {
    const ax = (line[i - 1][1] - p[1]) * kx, ay = (line[i - 1][0] - p[0]) * ky
    const bx = (line[i][1] - p[1]) * kx, by = (line[i][0] - p[0]) * ky
    const dx = bx - ax, dy = by - ay
    const len2 = dx * dx + dy * dy
    const t = len2 === 0 ? 0 : Math.max(0, Math.min(1, -(ax * dx + ay * dy) / len2))
    const x = ax + t * dx, y = ay + t * dy
    best = Math.min(best, Math.sqrt(x * x + y * y))
  }
  return best
}

export function bboxOf(lines: Coord[][], padM = 150): [number, number, number, number] {
  let s = 90, w = 180, n = -90, e = -180
  for (const l of lines) for (const [la, lo] of l) { s = Math.min(s, la); n = Math.max(n, la); w = Math.min(w, lo); e = Math.max(e, lo) }
  const dLat = padM / 110540, dLon = padM / (111320 * Math.cos(rad((s + n) / 2)))
  return [s - dLat, w - dLon, n + dLat, e + dLon]
}

/** Keep at most `max` points (for uploading the route to the family page). */
export function thin(line: Coord[], max = 300): Coord[] {
  if (line.length <= max) return line
  const step = (line.length - 1) / (max - 1)
  return Array.from({ length: max }, (_, i) => line[Math.round(i * step)])
}

/** Google encoded polyline with precision 6 (Valhalla). */
export function decodePolyline6(str: string): Coord[] {
  const out: Coord[] = []
  let i = 0, lat = 0, lon = 0
  while (i < str.length) {
    for (const which of [0, 1]) {
      let shift = 0, result = 0, b: number
      do { b = str.charCodeAt(i++) - 63; result |= (b & 0x1f) << shift; shift += 5 } while (b >= 0x20)
      const d = result & 1 ? ~(result >> 1) : result >> 1
      if (which === 0) lat += d; else lon += d
    }
    out.push([lat / 1e6, lon / 1e6])
  }
  return out
}

/** Share of route A's samples that lie within 25 m of route B (used to drop near-duplicate routes). */
export function overlap(a: Coord[], b: Coord[]): number {
  const s = samplesAlong(a, 60)
  return s.filter((p) => distanceToLine(p, b) < 25).length / Math.max(1, s.length)
}

// ---------- safety features from OpenStreetMap ----------
export type PoiKind = 'activity' | 'late' | 'lamp' | 'police' | 'hospital'
export interface Features {
  main: Coord[][]      // primary/secondary/tertiary/trunk roads
  lit: Coord[][]       // ways tagged lit=yes
  lonely: Coord[][]    // tracks, paths, bridleways
  pois: { p: Coord; kinds: PoiKind[] }[]
}

export type OsmEl = { type: string; id: number; lat?: number; lon?: number; center?: { lat: number; lon: number }; geometry?: { lat: number; lon: number }[]; tags?: Record<string, string> }

export function overpassSafetyQuery([s, w, n, e]: [number, number, number, number]) {
  const b = `${s.toFixed(5)},${w.toFixed(5)},${n.toFixed(5)},${e.toFixed(5)}`
  return `[out:json][timeout:40];
(
  way["highway"~"^(primary|primary_link|secondary|secondary_link|tertiary|tertiary_link|trunk|trunk_link)$"](${b});
  way["highway"]["lit"="yes"](${b});
  way["highway"~"^(track|path|bridleway)$"](${b});
);
out tags geom;
(
  node["shop"](${b});
  node["amenity"~"^(restaurant|cafe|fast_food|fuel|pharmacy|hospital|clinic|police|atm|bank|bus_station|marketplace)$"](${b});
  node["highway"~"^(bus_stop|street_lamp)$"](${b});
  node["public_transport"="platform"](${b});
  way["amenity"~"^(police|hospital|fuel)$"](${b});
);
out center tags;`
}

export function classify(elements: OsmEl[]): Features {
  const f: Features = { main: [], lit: [], lonely: [], pois: [] }
  for (const el of elements) {
    const t = el.tags ?? {}
    if (el.type === 'way' && el.geometry && t.highway) {
      const line = el.geometry.map((g) => [g.lat, g.lon] as Coord)
      if (/^(primary|secondary|tertiary|trunk)(_link)?$/.test(t.highway)) f.main.push(line)
      if (t.lit === 'yes') f.lit.push(line)
      if (/^(track|path|bridleway)$/.test(t.highway) && t.lit !== 'yes') f.lonely.push(line)
      continue
    }
    const lat = el.lat ?? el.center?.lat, lon = el.lon ?? el.center?.lon
    if (lat == null || lon == null) continue
    const kinds: PoiKind[] = []
    const a = t.amenity
    if (t.highway === 'street_lamp') kinds.push('lamp')
    if (a === 'police') kinds.push('police', 'late')
    if (a === 'hospital' || a === 'clinic') kinds.push('hospital', 'late')
    if (a === 'fuel' || a === 'fast_food' || a === 'pharmacy' || a === 'atm') kinds.push('late')
    if (t.shop || a === 'restaurant' || a === 'cafe' || a === 'fast_food' || a === 'marketplace' || a === 'bank' || a === 'bus_station' || a === 'fuel' || a === 'pharmacy' || t.highway === 'bus_stop' || t.public_transport === 'platform') kinds.push('activity')
    if (kinds.length) f.pois.push({ p: [lat, lon], kinds })
  }
  return f
}

// Simple grid so we don't compare every route point with every OSM point.
function grid(points: { p: Coord; i: number }[], cell = 0.0006) {
  const g = new Map<string, { p: Coord; i: number }[]>()
  for (const x of points) {
    const k = `${Math.floor(x.p[0] / cell)},${Math.floor(x.p[1] / cell)}`
    if (!g.has(k)) g.set(k, [])
    g.get(k)!.push(x)
  }
  return (p: Coord, r = 1) => {
    const cx = Math.floor(p[0] / cell), cy = Math.floor(p[1] / cell)
    const out: { p: Coord; i: number }[] = []
    for (let dx = -r; dx <= r; dx++) for (let dy = -r; dy <= r; dy++) out.push(...(g.get(`${cx + dx},${cy + dy}`) ?? []))
    return out
  }
}

export interface RouteMetrics {
  meters: number
  mainFrac: number     // share of the walk on main roads
  litFrac: number      // share on lit streets or near street lamps
  lonelyFrac: number   // share on unlit tracks / paths
  activityPerKm: number
  latePerKm: number    // places usually open late, per km
  police: number       // police stations within ~300 m of the route
  hospitals: number
  dataPoints: number   // how much OSM data we had (confidence)
}

export function measure(route: Coord[], f: Features): RouteMetrics {
  const samples = samplesAlong(route, 40)
  const n = Math.max(1, samples.length)
  const lineNear = (lines: Coord[][], radius: number) => {
    const pts: { p: Coord; i: number }[] = []
    lines.forEach((l, i) => samplesAlong(l, 15).forEach((p) => pts.push({ p, i })))
    const q = grid(pts)
    return samples.filter((s) => q(s).some((x) => dist(s, x.p) <= radius)).length / n
  }
  const lamps = grid(f.pois.filter((x) => x.kinds.includes('lamp')).map((x, i) => ({ p: x.p, i })))
  const poiIdx = grid(f.pois.map((x, i) => ({ p: x.p, i })), 0.003)
  const near = (kind: PoiKind, radius: number) => {
    const hit = new Set<number>()
    for (const s of samples) for (const x of poiIdx(s)) if (f.pois[x.i].kinds.includes(kind) && dist(s, x.p) <= radius) hit.add(x.i)
    return hit.size
  }
  const mainFrac = lineNear(f.main, 20)
  const litWays = lineNear(f.lit, 20)
  const lampFrac = samples.filter((s) => lamps(s).some((x) => dist(s, x.p) <= 35)).length / n
  const lonelyFrac = Math.max(0, lineNear(f.lonely, 12) - mainFrac * 0.5)
  const meters = lengthOf(route)
  const km = Math.max(0.2, meters / 1000)
  return {
    meters,
    mainFrac,
    litFrac: Math.max(litWays, lampFrac),
    lonelyFrac: Math.min(1, lonelyFrac),
    activityPerKm: near('activity', 50) / km,
    latePerKm: near('late', 80) / km,
    police: near('police', 300),
    hospitals: near('hospital', 400),
    dataPoints: f.main.length + f.lit.length + f.lonely.length + f.pois.length,
  }
}

const cap = (x: number, c: number) => Math.max(0, Math.min(1, x / c))

/** 0–100 safety score. Night weights lighting, main roads and late-open places; lonely paths cost a lot. */
export function safetyScore(m: RouteMetrics, night: boolean): number {
  const s = night
    ? 0.3 * m.litFrac + 0.25 * m.mainFrac + 0.2 * cap(m.latePerKm, 6) + 0.1 * cap(m.activityPerKm, 25) + 0.1 * cap(m.police, 2) + 0.05 * (1 - m.lonelyFrac) - 0.25 * m.lonelyFrac
    : 0.35 * cap(m.activityPerKm, 25) + 0.3 * m.mainFrac + 0.15 * cap(m.police, 2) + 0.1 * m.litFrac + 0.1 * (1 - m.lonelyFrac)
  return Math.round(Math.max(0, Math.min(1, s)) * 100)
}

export const isNight = (d: Date) => d.getHours() >= 19 || d.getHours() < 6

export interface Candidate { id: string; source: 'osrm' | 'valhalla'; line: Coord[]; meters: number; seconds: number }
export interface ScoredRoute extends Candidate { metrics: RouteMetrics; score: number; recommended: boolean; fastest: boolean }

/**
 * Pick the safest route that isn't much longer: at night up to 1.5× the fastest time, by day 1.3×.
 * Every 10% extra time costs 3 points, so a slightly safer but much longer route doesn't win.
 */
export function chooseSafest(routes: Omit<ScoredRoute, 'recommended' | 'fastest'>[], night: boolean): ScoredRoute[] {
  if (routes.length === 0) return []
  const fastest = Math.min(...routes.map((r) => r.seconds))
  const limit = fastest * (night ? 1.5 : 1.3)
  const value = (r: { score: number; seconds: number }) => r.score - 30 * (r.seconds / fastest - 1)
  const allowed = routes.filter((r) => r.seconds <= limit)
  const best = (allowed.length ? allowed : routes).reduce((a, b) => (value(b) > value(a) ? b : a))
  return routes
    .map((r) => ({ ...r, recommended: r.id === best.id, fastest: r.seconds === fastest }))
    .sort((a, b) => Number(b.recommended) - Number(a.recommended) || b.score - a.score)
}

/** Short human reasons for the card (keys + numbers, translated in the UI). */
export function reasons(m: RouteMetrics, night: boolean): { key: string; n?: number }[] {
  const out: { key: string; n?: number }[] = []
  if (m.mainFrac >= 0.5) out.push({ key: 'rt_main', n: Math.round(m.mainFrac * 100) })
  if (m.litFrac >= 0.3) out.push({ key: 'rt_lit', n: Math.round(m.litFrac * 100) })
  const places = Math.round(m.activityPerKm * (m.meters / 1000))
  if (places >= 3) out.push({ key: 'rt_places', n: places })
  if (night && m.latePerKm * (m.meters / 1000) >= 1) out.push({ key: 'rt_late', n: Math.round(m.latePerKm * (m.meters / 1000)) })
  if (m.police > 0) out.push({ key: 'rt_police', n: m.police })
  if (m.lonelyFrac >= 0.15) out.push({ key: 'rt_lonely', n: Math.round(m.lonelyFrac * 100) })
  if (m.dataPoints < 15) out.push({ key: 'rt_thin_data' })
  return out
}

// ---------- network (free services) ----------
const UA = { 'User-Agent': 'HerSafety/1.0 (women-safety hackathon app)' }

async function getJson(url: string, init: RequestInit = {}, ms = 12_000) {
  const ctl = new AbortController()
  const t = setTimeout(() => ctl.abort(), ms)
  try {
    const r = await fetch(url, { ...init, headers: { ...UA, ...(init.headers ?? {}) }, signal: ctl.signal })
    if (!r.ok) throw new Error(`HTTP ${r.status}`)
    return await r.json()
  } finally { clearTimeout(t) }
}

export interface PlaceHit { name: string; detail: string; lat: number; lon: number }

export async function searchPlaces(q: string, near: LatLon | null): Promise<PlaceHit[]> {
  if (q.trim().length < 3) return []
  const bias = near ? `&lat=${near.lat}&lon=${near.lon}` : ''
  try {
    const d = await getJson(`https://photon.komoot.io/api/?q=${encodeURIComponent(q)}&limit=7${bias}`, {}, 8000)
    const hits = (d.features ?? []).map((f: { geometry: { coordinates: [number, number] }; properties: Record<string, string> }) => ({
      name: f.properties.name ?? f.properties.street ?? q,
      detail: [f.properties.street, f.properties.district ?? f.properties.locality, f.properties.city, f.properties.state].filter(Boolean).join(', '),
      lat: f.geometry.coordinates[1],
      lon: f.geometry.coordinates[0],
    }))
    if (hits.length) return hits
  } catch { /* fall back */ }
  const vb = near ? `&viewbox=${near.lon - 0.3},${near.lat + 0.3},${near.lon + 0.3},${near.lat - 0.3}` : ''
  const d = await getJson(`https://nominatim.openstreetmap.org/search?format=jsonv2&limit=7&countrycodes=in&q=${encodeURIComponent(q)}${vb}`, {}, 8000)
  return (d ?? []).map((x: { name?: string; display_name: string; lat: string; lon: string }) => ({
    name: x.name || x.display_name.split(',')[0],
    detail: x.display_name.split(',').slice(1, 4).join(',').trim(),
    lat: Number(x.lat),
    lon: Number(x.lon),
  }))
}

async function osrmRoutes(a: LatLon, b: LatLon): Promise<Candidate[]> {
  const d = await getJson(`https://routing.openstreetmap.de/routed-foot/route/v1/foot/${a.lon},${a.lat};${b.lon},${b.lat}?overview=full&geometries=geojson&alternatives=3`)
  return (d.routes ?? []).map((r: { geometry: { coordinates: [number, number][] }; distance: number; duration: number }, i: number) => ({
    id: `osrm-${i}`, source: 'osrm' as const,
    line: r.geometry.coordinates.map(([lo, la]) => [la, lo] as Coord),
    meters: r.distance, seconds: r.duration,
  }))
}

async function valhallaRoutes(a: LatLon, b: LatLon, night: boolean): Promise<Candidate[]> {
  const body = {
    locations: [{ lat: a.lat, lon: a.lon }, { lat: b.lat, lon: b.lon }],
    costing: 'pedestrian',
    // At night: strongly prefer lit streets, avoid alleys and tracks.
    costing_options: { pedestrian: night ? { use_lit: 1, alley_factor: 5, use_tracks: 0, walkway_factor: 1.2 } : { use_lit: 0.5 } },
    alternates: 2,
    units: 'kilometers',
  }
  const d = await getJson('https://valhalla1.openstreetmap.de/route', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
  const trips = [d.trip, ...((d.alternates ?? []).map((x: { trip: unknown }) => x.trip))].filter(Boolean)
  return trips.map((t: { legs: { shape: string }[]; summary: { length: number; time: number } }, i: number) => ({
    id: `valhalla-${i}`, source: 'valhalla' as const,
    line: decodePolyline6(t.legs[0].shape),
    meters: t.summary.length * 1000, seconds: t.summary.time,
  }))
}

// Same mirror order as nearby.ts (maps.mail.ru first — the most reliable free mirror in our live checks).
const OVERPASS = ['https://maps.mail.ru/osm/tools/overpass/api/interpreter', 'https://overpass-api.de/api/interpreter', 'https://overpass.kumi.systems/api/interpreter', 'https://overpass.private.coffee/api/interpreter']
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms))

/**
 * OSM safety data for the area around all candidate routes.
 * Free Overpass servers often refuse busy-time requests (HTTP 429/504), so we try every mirror twice
 * with a short pause. `ok:false` means "couldn't load", which the UI shows differently from "area has little data".
 */
// Last area we loaded (30 min): re-planning or "Try again" nearby doesn't hit the free server again.
let areaCache: { box: [number, number, number, number]; features: Features; at: number } | null = null
export const boxInside = (a: [number, number, number, number], b: [number, number, number, number]) => a[0] >= b[0] && a[1] >= b[1] && a[2] <= b[2] && a[3] <= b[3]

export async function safetyFeatures(lines: Coord[][], budgetMs = 75_000): Promise<{ features: Features; ok: boolean }> {
  const need = bboxOf(lines)
  if (areaCache && Date.now() - areaCache.at < 30 * 60_000 && boxInside(need, areaCache.box)) return { features: areaCache.features, ok: true }
  // Ask for a slightly bigger area (+400 m) so alternative routes planned next usually fit the cache.
  const box = bboxOf(lines, 550)
  const body = new URLSearchParams({ data: overpassSafetyQuery(box) }).toString()
  const until = Date.now() + budgetMs
  // A "cold" area can take 25–35 s the first time on the free server, so each try may wait up to 45 s.
  for (let round = 0; round < 2; round++) {
    for (const url of OVERPASS) {
      const left = until - Date.now()
      if (left < 5_000) break
      try {
        const d = await getJson(url, { method: 'POST', body, headers: { 'Content-Type': 'application/x-www-form-urlencoded' } }, Math.min(45_000, left))
        if (Array.isArray(d.elements)) {
          const features = classify(d.elements)
          areaCache = { box, features, at: Date.now() }
          return { features, ok: true }
        }
      } catch { /* next mirror */ }
    }
    if (round === 0 && until - Date.now() > 10_000) await sleep(2000)
  }
  return { features: { main: [], lit: [], lonely: [], pois: [] }, ok: false }
}

/** Removes candidates that are ≥ 85 % the same path as one already kept. */
export function dedupe(c: Candidate[]): Candidate[] {
  const kept: Candidate[] = []
  for (const r of c) if (!kept.some((k) => overlap(r.line, k.line) > 0.85 && overlap(k.line, r.line) > 0.85)) kept.push(r)
  return kept
}

export type DataStatus = 'good' | 'thin' | 'failed'
export interface RoutePlan { routes: ScoredRoute[]; night: boolean; dataOk: boolean; dataStatus: DataStatus }

/** Full pipeline: candidate routes from two routers → OSM safety data → scores → time-aware choice. */
export async function planSafeRoutes(from: LatLon, to: LatLon, when = new Date()): Promise<RoutePlan> {
  const night = isNight(when)
  const results = await Promise.allSettled([osrmRoutes(from, to), valhallaRoutes(from, to, night)])
  // Valhalla first: at night it is asked to prefer lit streets and avoid alleys.
  const all = results.flatMap((r) => (r.status === 'fulfilled' ? r.value : [])).filter((c) => c.line.length > 1)
  all.sort((a, b) => (a.source === b.source ? 0 : a.source === 'valhalla' ? -1 : 1))
  const candidates = dedupe(all).slice(0, 5)
  if (!candidates.length) throw new Error('No walking route found')
  const { features, ok } = await safetyFeatures(candidates.map((c) => c.line))
  const scored = candidates.map((c) => {
    const metrics = measure(c.line, features)
    return { ...c, metrics, score: safetyScore(metrics, night) }
  })
  const dataOk = ok && scored.some((s) => s.metrics.dataPoints >= 15)
  const dataStatus: DataStatus = !ok ? 'failed' : dataOk ? 'good' : 'thin'
  return { routes: chooseSafest(scored, night), night, dataOk, dataStatus }
}

// ---------- live walk tracking (pure, tested) ----------
export const OFF_ROUTE_M = 120
export const OFF_ROUTE_MS = 45_000
export const ARRIVED_M = 50

export interface Track { offSince: number | null; asked: boolean }
export interface TrackResult { track: Track; offBy: number; off: boolean; askNow: boolean; arrived: boolean; leftM: number }

/**
 * One GPS fix → walk status. Off the route for 45 s (more than 120 m away, allowing for GPS error)
 * → ask "Are you OK?" once. Within 50 m of the destination → arrived.
 */
export function trackStep(track: Track, p: Coord, accuracy: number | null, route: Coord[], dest: Coord, now: number): TrackResult {
  const offBy = distanceToLine(p, route)
  const slack = Math.min(Math.max(accuracy ?? 0, 0), 80)
  const off = offBy > OFF_ROUTE_M + slack
  const offSince = off ? (track.offSince ?? now) : null
  const askNow = off && !track.asked && now - (offSince ?? now) >= OFF_ROUTE_MS
  const toDest = dist(p, dest)
  return {
    track: { offSince, asked: off ? track.asked || askNow : false },
    offBy, off, askNow,
    arrived: toDest <= ARRIVED_M + Math.min(slack, 30),
    leftM: remainingMeters(p, route),
  }
}

/** Metres left along the route from the closest point to `p`. */
export function remainingMeters(p: Coord, route: Coord[]): number {
  if (route.length < 2) return route.length ? Math.round(dist(p, route[0])) : 0
  let seg = 0, bestD = Infinity
  for (let i = 0; i < route.length - 1; i++) {
    const d = distanceToLine(p, [route[i], route[i + 1]])
    if (d < bestD) { bestD = d; seg = i }
  }
  return Math.round(dist(p, route[seg + 1]) + lengthOf(route.slice(seg + 1)))
}

/** Walk timer: route time + 25 % + 5 min buffer, rounded up to 5 min (min 10, max 120). */
export function suggestedMinutes(seconds: number): number {
  const m = (seconds / 60) * 1.25 + 5
  return Math.min(120, Math.max(10, Math.ceil(m / 5) * 5))
}

/** Google Maps walking navigation that follows our chosen route (3 waypoints sampled from it). */
export function navigationLink(route: Coord[], to: LatLon): string {
  const pts = samplesAlong(route, Math.max(100, lengthOf(route) / 4)).slice(1, -1).slice(0, 3)
  const wp = pts.map(([la, lo]) => `${la.toFixed(5)},${lo.toFixed(5)}`).join('|')
  return `https://www.google.com/maps/dir/?api=1&destination=${to.lat},${to.lon}&travelmode=walking${wp ? `&waypoints=${encodeURIComponent(wp)}` : ''}`
}
