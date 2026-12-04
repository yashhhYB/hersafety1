# Design — safe route

## Files
| File | Role |
|---|---|
| `src/lib/route.ts` | Pure geometry (distance, sampling, distance-to-line, polyline6), OSM classify + measure, `safetyScore`, `chooseSafest`, `reasons`, network calls (`searchPlaces`, OSRM, Valhalla, Overpass with retries), `planSafeRoutes`, live tracking (`trackStep`, `remainingMeters`, `suggestedMinutes`). |
| `src/components/RouteMap.tsx` | Free map: MapLibre when installed, tile + SVG fallback with auto-fit zoom. |
| `src/app/safewalk.tsx` | Search → route cards on the map → start; live screen with off-route and arrival prompts. |
| `src/lib/live.ts`, `useLiveShare.ts` | `setLiveRoute`, `setOffRoute`; every GPS fix goes to the screen, server updates every ~15 s. |
| `supabase/migrations/20261204000000_live_route.sql` | `route jsonb (≤400 pts)`, destination, `off_route`; `set_live_route`, `set_off_route` (secret-checked), `get_live_share` returns them. |
| `docs/live/index.html` | Leaflet page draws route, destination and banner. |

## Scoring
```
night = 0.30·lit + 0.25·main + 0.20·min(late/km,6)/6 + 0.10·min(places/km,25)/25 + 0.10·min(police,2)/2 + 0.05·(1−lonely) − 0.25·lonely
day   = 0.35·min(places/km,25)/25 + 0.30·main + 0.15·min(police,2)/2 + 0.10·lit + 0.10·(1−lonely)
value = score − 30·(time/fastest − 1)      (every 10 % slower costs 3 points)
```
Samples every 40 m along the route; a grid index keeps it fast (≈ 1 ms per route on a phone).

## Free services and limits
- Photon / Nominatim (search), routing.openstreetmap.de (OSRM foot), valhalla1.openstreetmap.de, 3 Overpass mirrors × 2 rounds, OSM tiles. One Overpass query per plan covers all routes (bounding box + 150 m).
- No keys, no tracking; only the route and destination name go to Supabase, and only while a walk is active (expires in 6 h).

## Why not crime data
India has no open, street-level crime data. OSM signals (main roads, street lights, open shops, police) are what women themselves use ("take the busy, lit road"). The app says so on screen.
