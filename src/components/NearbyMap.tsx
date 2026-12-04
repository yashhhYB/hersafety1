// Free map, no API key.
// - Installed app (APK / dev build): MapLibre native map with OpenStreetMap tiles (pinch, zoom).
// - Expo Go (no MapLibre inside): a lightweight map built from OpenStreetMap tile images, with the same markers.
import { useState } from 'react'
import { Image, Text, TurboModuleRegistry, View, type LayoutChangeEvent } from 'react-native'
import type { Place } from '@/lib/nearby'
import { C, F } from '@/theme'

const hasMapLibre = (() => {
  try { return TurboModuleRegistry.get('MLRNLogModule') != null } catch { return false }
})()

const osmStyle = {
  version: 8 as const,
  sources: { osm: { type: 'raster' as const, tiles: ['https://tile.openstreetmap.org/{z}/{x}/{y}.png'], tileSize: 256, attribution: '© OpenStreetMap contributors' } },
  layers: [{ id: 'osm', type: 'raster' as const, source: 'osm' }],
}
export const dotColor: Record<Place['kind'], string> = { police: C.lilacInk, hospital: C.coral, pharmacy: C.mintInk }

type Pt = { lat: number; lon: number }

export default function NearbyMap({ here, places, height = 280 }: { here: Pt; places: Place[]; height?: number }) {
  if (hasMapLibre) {
    try {
      // eslint-disable-next-line @typescript-eslint/no-require-imports
      const { Map, Camera, Marker } = require('@maplibre/maplibre-react-native') as typeof import('@maplibre/maplibre-react-native')
      return (
        <View style={{ height, borderRadius: 24, overflow: 'hidden' }}>
          <Map style={{ flex: 1 }} mapStyle={osmStyle} attribution logo={false}>
            <Camera initialViewState={{ center: [here.lon, here.lat], zoom: 14 }} />
            <Marker lngLat={[here.lon, here.lat]}><Dot color={C.berry} size={18} /></Marker>
            {places.slice(0, 30).map((p) => (
              <Marker key={p.id} lngLat={[p.lon, p.lat]}><Dot color={dotColor[p.kind]} size={14} /></Marker>
            ))}
          </Map>
        </View>
      )
    } catch { /* fall through to tile map */ }
  }
  return <TileMap here={here} places={places} height={height} />
}

function Dot({ color, size }: { color: string; size: number }) {
  return <View style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: color, borderWidth: 3, borderColor: '#fff' }} />
}

// Web-Mercator maths (standard OSM "slippy map" formulas).
export function project(lat: number, lon: number, zoom: number) {
  const n = 2 ** zoom
  const x = ((lon + 180) / 360) * n
  const latRad = (lat * Math.PI) / 180
  const y = ((1 - Math.log(Math.tan(latRad) + 1 / Math.cos(latRad)) / Math.PI) / 2) * n
  return { x, y } // in tile units
}

function TileMap({ here, places, height }: { here: Pt; places: Place[]; height: number }) {
  const [w, setW] = useState(0)
  const zoom = 14
  const T = 256
  const c = project(here.lat, here.lon, zoom)
  const onLayout = (e: LayoutChangeEvent) => setW(e.nativeEvent.layout.width)
  // pixel offset of the centre inside the tile grid
  const toScreen = (p: Pt) => {
    const q = project(p.lat, p.lon, zoom)
    return { left: w / 2 + (q.x - c.x) * T, top: height / 2 + (q.y - c.y) * T }
  }
  const cx = Math.floor(c.x), cy = Math.floor(c.y)
  const tiles: { x: number; y: number }[] = []
  for (let dx = -2; dx <= 2; dx++) for (let dy = -2; dy <= 2; dy++) tiles.push({ x: cx + dx, y: cy + dy })

  return (
    <View onLayout={onLayout} style={{ height, borderRadius: 24, overflow: 'hidden', backgroundColor: C.mint }}>
      {w > 0 && tiles.map((t) => (
        <Image
          key={`${t.x}-${t.y}`}
          source={{ uri: `https://tile.openstreetmap.org/${zoom}/${t.x}/${t.y}.png`, headers: { 'User-Agent': 'HerSafety/1.0 (hackathon demo)' } }}
          style={{ position: 'absolute', width: T, height: T, left: w / 2 + (t.x - c.x) * T, top: height / 2 + (t.y - c.y) * T }}
        />
      ))}
      {w > 0 && places.slice(0, 30).map((p) => {
        const s = toScreen(p)
        if (s.left < -10 || s.left > w + 10 || s.top < -10 || s.top > height + 10) return null
        return <View key={p.id} style={{ position: 'absolute', left: s.left - 7, top: s.top - 7 }}><Dot color={dotColor[p.kind]} size={14} /></View>
      })}
      {w > 0 && <View style={{ position: 'absolute', left: w / 2 - 9, top: height / 2 - 9 }}><Dot color={C.berry} size={18} /></View>}
      <Text style={{ position: 'absolute', right: 6, bottom: 4, fontFamily: F.body, fontSize: 10, color: C.muted, backgroundColor: 'rgba(255,255,255,0.8)', paddingHorizontal: 4 }}>© OpenStreetMap</Text>
    </View>
  )
}
