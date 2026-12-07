# Tasks — safe route

- [x] 1. Geometry + OSM classify + measure + scoring in `route.ts` (R3) — 18 property/unit tests
- [x] 2. Search, OSRM, Valhalla (night costing), Overpass mirrors with retry, dedupe, `planSafeRoutes` (R1, R2, R4)
- [x] 3. Live test against real services: `windows/5-TEST-SAFE-ROUTE.bat` → `docs/SAFE-ROUTE-LIVE-TEST.md` (Pune ×2, Mumbai, day + night)
- [x] 4. Fix found by the live test: busy Overpass looked like "no data" → retry twice, `dataStatus: good | thin | failed`, UI hides scores on failure (R4)
- [x] 4b. Second live test: cold areas need > 25 s → 45 s per try, 75 s budget; broken mirrors → `maps.mail.ru` first; 30-min area cache. Loaded 8/10 (was 3/6)
- [x] 5. `RouteMap.tsx` free map with all routes (R5)
- [x] 6. Supabase `live_route` migration + RPCs, security-tested on the live database (wrong secret refused, 400-point cap, no direct table reads) (R6, R7)
- [x] 7. New `safewalk.tsx`: search, route cards with reasons + badges, timer from route time, navigation link, live map, off-route + arrival (R1–R6)
- [x] 8. `trackStep` / `remainingMeters` / `suggestedMinutes` tests (off-route after 45 s asks once, GPS accuracy slack, arrival, timer)
- [x] 9. Strings in all 6 languages (`i18n-extra3.ts`), covered by the translation-completeness test
- [x] 10. Family live page draws route, destination, off-route banner (checked in a headless browser)
- [ ] 11. Optional: Adaption "route brief" — send only non-identifying route facts (no location) for a one-line spoken summary
