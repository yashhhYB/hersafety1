import { describe, it, expect } from 'vitest'
import fc from 'fast-check'
import { dist, samplesAlong, distanceToLine, decodePolyline6, overlap, classify, measure, safetyScore, chooseSafest, reasons, isNight, thin, dedupe, navigationLink, type Coord, type RouteMetrics , trackStep, suggestedMinutes } from './route'

const line: Coord[] = [[18.5200, 73.8500], [18.5200, 73.8600], [18.5300, 73.8600]] // ~1.05 km + 1.1 km (Pune)
const coord = fc.tuple(fc.double({ min: 8, max: 35, noNaN: true }), fc.double({ min: 68, max: 97, noNaN: true }))

describe('route geometry', () => {
  it('samples are evenly spaced and include both ends (property)', () => {
    fc.assert(fc.property(fc.array(coord, { minLength: 2, maxLength: 6 }), fc.integer({ min: 20, max: 200 }), (pts, step) => {
      const near = pts.map(([a, b]) => [18.5 + (a % 0.02), 73.8 + (b % 0.02)] as Coord)
      const s = samplesAlong(near, step)
      for (let i = 1; i < s.length - 1; i++) if (dist(s[i - 1], s[i]) > step + 1) return false
      return dist(s[0], near[0]) < 0.01 && dist(s[s.length - 1], near[near.length - 1]) < 1.01
    }))
  })
  it('a point on the route is ~0 m away, a point 1 km away is ~1 km away', () => {
    expect(distanceToLine([18.52, 73.855], line)).toBeLessThan(1)
    expect(distanceToLine([18.511, 73.855], line)).toBeGreaterThan(950)
  })
  it('distance to a line is never more than distance to its first point (property)', () => {
    const nearPune = fc.tuple(fc.double({ min: 18.47, max: 18.57, noNaN: true }), fc.double({ min: 73.80, max: 73.91, noNaN: true }))
    fc.assert(fc.property(nearPune, (p) => distanceToLine(p as Coord, line) <= dist(p as Coord, line[0]) * 1.005 + 0.5))
  })
  it('decodes Valhalla polyline6', () => {
    // Google's example string; at precision 6 the values are 10× smaller than at precision 5
    const d = decodePolyline6('_p~iF~ps|U_ulLnnqC_mqNvxq`@')
    expect(d.length).toBe(3)
    expect(d[0][0]).toBeCloseTo(3.85, 5)
    expect(d[0][1]).toBeCloseTo(-12.02, 5)
    expect(d[2][1]).toBeCloseTo(-12.6453, 5)
  })
  it('identical routes overlap 100%, far-apart routes ~0%', () => {
    expect(overlap(line, line)).toBe(1)
    expect(overlap(line, line.map(([a, b]) => [a + 0.05, b] as Coord))).toBe(0)
  })
  it('thin keeps first/last and respects the limit (property)', () => {
    fc.assert(fc.property(fc.array(coord, { minLength: 2, maxLength: 900 }), fc.integer({ min: 2, max: 400 }), (pts, max) => {
      const t = thin(pts as Coord[], max)
      return t.length <= Math.max(max, 2) && t[0] === pts[0] && t[t.length - 1] === pts[pts.length - 1]
    }))
  })
})

// Two parallel routes: "main" is a lit main road with shops; "lane" is an unlit track.
const main: Coord[] = [[18.5200, 73.8500], [18.5200, 73.8600]]
const lane: Coord[] = [[18.5240, 73.8500], [18.5240, 73.8600]]
const osm: Parameters<typeof classify>[0] = [
  { type: 'way', id: 1, tags: { highway: 'secondary', lit: 'yes' }, geometry: main.map(([lat, lon]) => ({ lat, lon })) },
  { type: 'way', id: 2, tags: { highway: 'track' }, geometry: lane.map(([lat, lon]) => ({ lat, lon })) },
  ...Array.from({ length: 12 }, (_, i) => ({ type: 'node', id: 100 + i, lat: 18.5201, lon: 73.8505 + i * 0.0008, tags: { shop: 'general' } })),
  { type: 'node', id: 200, lat: 18.5205, lon: 73.8550, tags: { amenity: 'fuel' } },
  { type: 'node', id: 201, lat: 18.5210, lon: 73.8580, tags: { amenity: 'police' } },
]

describe('route safety scoring', () => {
  const f = classify(osm)
  const mMain = measure(main, f)
  const mLane = measure(lane, f)
  it('reads main road, lit street, lonely track, shops, late-open places and police from OSM', () => {
    expect(mMain.mainFrac).toBeGreaterThan(0.9)
    expect(mMain.litFrac).toBeGreaterThan(0.9)
    expect(mMain.activityPerKm).toBeGreaterThan(8)
    expect(mMain.police).toBe(1)
    expect(mLane.lonelyFrac).toBeGreaterThan(0.9)
    expect(mLane.mainFrac).toBe(0)
  })
  it('the busy lit main road scores far higher than the dark track, day and night', () => {
    expect(safetyScore(mMain, true)).toBeGreaterThan(safetyScore(mLane, true) + 40)
    expect(safetyScore(mMain, false)).toBeGreaterThan(safetyScore(mLane, false) + 30)
  })
  const base: RouteMetrics = { meters: 1000, mainFrac: 0.5, litFrac: 0.5, lonelyFrac: 0.1, activityPerKm: 10, latePerKm: 2, police: 0, hospitals: 0, dataPoints: 50 }
  const unit = fc.double({ min: 0, max: 1, noNaN: true })
  it('more lighting never lowers the night score (property)', () => {
    fc.assert(fc.property(unit, unit, (a, b) => safetyScore({ ...base, litFrac: Math.max(a, b) }, true) >= safetyScore({ ...base, litFrac: Math.min(a, b) }, true)))
  })
  it('more lonely path never raises the score (property)', () => {
    fc.assert(fc.property(unit, unit, fc.boolean(), (a, b, night) => safetyScore({ ...base, lonelyFrac: Math.max(a, b) }, night) <= safetyScore({ ...base, lonelyFrac: Math.min(a, b) }, night)))
  })
  it('score is always 0–100 (property)', () => {
    fc.assert(fc.property(unit, unit, unit, fc.double({ min: 0, max: 100, noNaN: true }), fc.boolean(), (m, l, lo, act, night) => {
      const s = safetyScore({ ...base, mainFrac: m, litFrac: l, lonelyFrac: lo, activityPerKm: act }, night)
      return s >= 0 && s <= 100
    }))
  })
  it('reasons explain the choice', () => {
    const r = reasons(mMain, true).map((x) => x.key)
    expect(r).toEqual(expect.arrayContaining(['rt_main', 'rt_lit', 'rt_places', 'rt_police']))
    expect(reasons(mLane, true).map((x) => x.key)).toContain('rt_lonely')
  })
})

describe('choosing the route', () => {
  const r = (id: string, score: number, seconds: number) => ({ id, source: 'osrm' as const, line, meters: seconds * 1.3, seconds, metrics: {} as RouteMetrics, score })
  it('at night picks the safer route even if it is a bit longer', () => {
    const out = chooseSafest([r('fast', 40, 600), r('safe', 80, 720)], true)
    expect(out[0].id).toBe('safe')
    expect(out[0].recommended).toBe(true)
    expect(out.find((x) => x.id === 'fast')?.fastest).toBe(true)
  })
  it('never recommends a route over 1.5× the fastest time at night or 1.3× by day', () => {
    expect(chooseSafest([r('fast', 40, 600), r('long', 95, 1000)], true)[0].id).toBe('fast')
    expect(chooseSafest([r('fast', 40, 600), r('long', 95, 800)], false)[0].id).toBe('fast')
  })
  it('exactly one route is recommended (property)', () => {
    fc.assert(fc.property(fc.array(fc.tuple(fc.integer({ min: 0, max: 100 }), fc.integer({ min: 60, max: 4000 })), { minLength: 1, maxLength: 6 }), fc.boolean(), (xs, night) => {
      const out = chooseSafest(xs.map(([s, t], i) => r(`r${i}`, s, t)), night)
      return out.filter((x) => x.recommended).length === 1
    }))
  })
  it('night is 7 PM to 6 AM', () => {
    expect(isNight(new Date(2026, 11, 4, 19, 0))).toBe(true)
    expect(isNight(new Date(2026, 11, 4, 5, 59))).toBe(true)
    expect(isNight(new Date(2026, 11, 4, 12, 0))).toBe(false)
  })
  it('drops duplicate routes from the two routers', () => {
    const c = (id: string, l: Coord[]) => ({ id, source: 'osrm' as const, line: l, meters: 1, seconds: 1 })
    expect(dedupe([c('a', main), c('b', main), c('c', lane)]).map((x) => x.id)).toEqual(['a', 'c'])
  })
  it('navigation link follows the chosen route with waypoints', () => {
    const u = navigationLink(line, { lat: 18.53, lon: 73.86 })
    expect(u).toContain('travelmode=walking')
    expect(u).toContain('waypoints=')
  })
})

describe('live walk tracking', () => {
  const route: [number, number][] = [[18.5, 73.85], [18.505, 73.85], [18.51, 73.85]]
  const dest: [number, number] = [18.51, 73.85]
  it('on the route → not off, not arrived', () => {
    const r = trackStep({ offSince: null, asked: false }, [18.503, 73.8501], 10, route, dest, 0)
    expect(r.off).toBe(false); expect(r.arrived).toBe(false)
    expect(r.leftM).toBeGreaterThan(700)
  })
  it('asks once after 45 s off the route, then resets when back', () => {
    const far: [number, number] = [18.503, 73.853] // ~315 m east
    let t = { offSince: null as number | null, asked: false }
    let r = trackStep(t, far, 10, route, dest, 0); expect(r.off).toBe(true); expect(r.askNow).toBe(false); t = r.track
    r = trackStep(t, far, 10, route, dest, 30_000); expect(r.askNow).toBe(false); t = r.track
    r = trackStep(t, far, 10, route, dest, 46_000); expect(r.askNow).toBe(true); t = r.track
    r = trackStep(t, far, 10, route, dest, 60_000); expect(r.askNow).toBe(false); t = r.track
    r = trackStep(t, [18.503, 73.85], 10, route, dest, 70_000); expect(r.off).toBe(false); expect(r.track).toEqual({ offSince: null, asked: false })
  })
  it('poor GPS accuracy widens the allowance', () => {
    const p: [number, number] = [18.503, 73.8515] // ~160 m off
    expect(trackStep({ offSince: null, asked: false }, p, 5, route, dest, 0).off).toBe(true)
    expect(trackStep({ offSince: null, asked: false }, p, 70, route, dest, 0).off).toBe(false)
  })
  it('arrives within ~50 m', () => {
    expect(trackStep({ offSince: null, asked: false }, [18.5097, 73.85], 10, route, dest, 0).arrived).toBe(true)
    expect(trackStep({ offSince: null, asked: false }, [18.508, 73.85], 10, route, dest, 0).arrived).toBe(false)
  })
  it('suggested timer', () => {
    expect(suggestedMinutes(17 * 60)).toBe(30)
    expect(suggestedMinutes(60)).toBe(10)
    expect(suggestedMinutes(5 * 3600)).toBe(120)
  })
})

describe('area cache', () => {
  it('boxInside', async () => {
    const { boxInside } = await import('./route')
    expect(boxInside([18.5, 73.8, 18.6, 73.9], [18.4, 73.7, 18.7, 74])).toBe(true)
    expect(boxInside([18.3, 73.8, 18.6, 73.9], [18.4, 73.7, 18.7, 74])).toBe(false)
  })
})
