// Route map for SafeWalk — free OpenStreetMap.
// Installed app: MapLibre (pinch/zoom). Expo Go / web: OSM tile images + SVG route lines, auto-fitted.
import { useState } from 'react'
import { Image, Text, TurboModuleRegistry, View, type LayoutChangeEvent } from 'react-native'
import Svg, { Polyline, Circle } from 'react-native-svg'
import { project } from './NearbyMap'
import type { Coord } from '@/lib/route'
import { C, F } from '@/theme'

export interface MapRoute { id: string; line: Coord[]; recommended?: boolean; selected?: boolean }

const hasMapLibre = (() => { try { return TurboModuleRegistry.get('MLRNLogModule') != null } catch { return false } })()
const osmStyle = {
  version: 8 as const,
  sources: { osm: { type: 'raster' as const, tiles: ['https://tile.openstreetmap.org/{z}/{x}/{y}.png'], tileSize: 256, attribution: '© OpenStreetMap contributors' } },
  layers: [{ id: 'osm', type: 'raster' as const, source: 'osm' }],
}
const colorFor = (r: MapRoute) => (r.selected ? C.coral : r.recommended ? C.mintInk : '#8E86A0')

/** Zoom level that fits all points into w×h pixels (Web-Mercator). */
export function fitZoom(points: Coord[], w: number, h: number, pad = 28): number {
  if (points.length < 2) return 15
  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity
  for (const [la, lo] of points) {
    const p = project(la, lo, 0)
    minX = Math.min(minX, p.x); maxX = Math.max(maxX, p.x); minY = Math.min(minY, p.y); maxY = Math.max(maxY, p.y)
  }
  const zx = Math.log2((w - 2 * pad) / (256 * Math.max(1e-9, maxX - minX)))
  const zy = Math.log2((h - 2 * pad) / (256 * Math.max(1e-9, maxY - minY)))
  return Math.max(3, Math.min(17, Math.floor(Math.min(zx, zy))))
}

export default function RouteMap({ routes, start, dest, me, height = 300 }: { routes: MapRoute[]; start?: Coord; dest?: Coord; me?: Coord | null; height?: number }) {
  const [w, setW] = useState(0)
  const ordered = [...routes].sort((a, b) => Number(!!a.selected) - Number(!!b.selected)) // selected drawn last (on top)
  const all: Coord[] = [...routes.flatMap((r) => r.line), ...(start ? [start] : []), ...(dest ? [dest] : []), ...(me ? [me] : [])]

  if (hasMapLibre && all.length) {
    try {
      // eslint-disable-next-line @typescript-eslint/no-require-imports
      const ML = require('@maplibre/maplibre-react-native') as typeof import('@maplibre/maplibre-react-native')
      const lats = all.map((p) => p[0]), lons = all.map((p) => p[1])
      const bounds: [number, number, number, number] = [Math.min(...lons), Math.min(...lats), Math.max(...lons), Math.max(...lats)]
      return (
        <View style={{ height, borderRadius: 24, overflow: 'hidden' }}>
          <ML.Map style={{ flex: 1 }} mapStyle={osmStyle} attribution logo={false}>
            <ML.Camera initialViewState={{ bounds, padding: { top: 40, bottom: 40, left: 40, right: 40 } } as never} />
            {ordered.map((r) => (
              <ML.GeoJSONSource key={r.id} id={`src-${r.id}`} data={{ type: 'Feature', properties: {}, geometry: { type: 'LineString', coordinates: r.line.map(([la, lo]) => [lo, la]) } }}>
                <ML.Layer id={`line-${r.id}`} type="line"
                  paint={{ 'line-color': colorFor(r), 'line-width': r.selected ? 7 : 4, 'line-opacity': r.selected ? 1 : 0.7 }}
                  layout={{ 'line-cap': 'round', 'line-join': 'round' }} />
              </ML.GeoJSONSource>
            ))}
            {start && <ML.Marker lngLat={[start[1], start[0]]}><Dot color={C.berry} /></ML.Marker>}
            {dest && <ML.Marker lngLat={[dest[1], dest[0]]}><Dot color={C.coral} size={20} /></ML.Marker>}
            {me && <ML.Marker lngLat={[me[1], me[0]]}><Dot color="#2F80ED" size={18} /></ML.Marker>}
          </ML.Map>
        </View>
      )
    } catch { /* fall through */ }
  }

  // Tile-image map (works everywhere, no native code)
  const onLayout = (e: LayoutChangeEvent) => setW(e.nativeEvent.layout.width)
  const z = w ? fitZoom(all, w, height) : 15
  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity
  for (const [la, lo] of all) { const p = project(la, lo, z); minX = Math.min(minX, p.x); maxX = Math.max(maxX, p.x); minY = Math.min(minY, p.y); maxY = Math.max(maxY, p.y) }
  const cx = all.length ? (minX + maxX) / 2 : 0, cy = all.length ? (minY + maxY) / 2 : 0
  const T = 256
  const px = ([la, lo]: Coord) => { const p = project(la, lo, z); return { x: w / 2 + (p.x - cx) * T, y: height / 2 + (p.y - cy) * T } }
  const tiles: { x: number; y: number }[] = []
  if (w && all.length) {
    const x0 = Math.floor(cx - w / 2 / T), x1 = Math.floor(cx + w / 2 / T), y0 = Math.floor(cy - height / 2 / T), y1 = Math.floor(cy + height / 2 / T)
    for (let x = x0; x <= x1; x++) for (let y = y0; y <= y1; y++) tiles.push({ x, y })
  }
  return (
    <View onLayout={onLayout} style={{ height, borderRadius: 24, overflow: 'hidden', backgroundColor: C.mint }}>
      {tiles.map((t) => (
        <Image key={`${z}-${t.x}-${t.y}`} source={{ uri: `https://tile.openstreetmap.org/${z}/${t.x}/${t.y}.png`, headers: { 'User-Agent': 'HerSafety/1.0' } }}
          style={{ position: 'absolute', width: T, height: T, left: w / 2 + (t.x - cx) * T, top: height / 2 + (t.y - cy) * T }} />
      ))}
      {w > 0 && (
        <Svg width={w} height={height} style={{ position: 'absolute', left: 0, top: 0 }}>
          {ordered.map((r) => (
            <Polyline key={r.id} points={r.line.map((p) => { const q = px(p); return `${q.x.toFixed(1)},${q.y.toFixed(1)}` }).join(' ')}
              fill="none" stroke={colorFor(r)} strokeWidth={r.selected ? 7 : 4} strokeOpacity={r.selected ? 1 : 0.75} strokeLinecap="round" strokeLinejoin="round"
              strokeDasharray={r.selected || r.recommended ? undefined : '8 6'} />
          ))}
          {start && <Circle cx={px(start).x} cy={px(start).y} r={8} fill={C.berry} stroke="#fff" strokeWidth={3} />}
          {dest && <Circle cx={px(dest).x} cy={px(dest).y} r={10} fill={C.coral} stroke="#fff" strokeWidth={3} />}
          {me && <Circle cx={px(me).x} cy={px(me).y} r={9} fill="#2F80ED" stroke="#fff" strokeWidth={3} />}
        </Svg>
      )}
      <Text style={{ position: 'absolute', right: 6, bottom: 4, fontFamily: F.body, fontSize: 10, color: C.muted, backgroundColor: 'rgba(255,255,255,0.8)', paddingHorizontal: 4 }}>© OpenStreetMap</Text>
    </View>
  )
}

function Dot({ color, size = 16 }: { color: string; size?: number }) {
  return <View style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: color, borderWidth: 3, borderColor: '#fff' }} />
}
