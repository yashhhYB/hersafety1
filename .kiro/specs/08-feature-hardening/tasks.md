# Tasks
- [x] 1. R1 fast location with 6 s cap + last-known fallback + "approximate" notice on SOS Active. Tests: `withTimeout` (quick, slow, failing GPS).
- [x] 2. R2 loud alarm in 6 languages + strong vibration, stops on "I'm safe" / leaving screen. Tests: every language has alarm text.
- [x] 3. R3 SafeWalk backup notifications + deep links from notification taps. Tests: backup times property.
- [x] 4. R4 Overpass mirrors, timeout, 10 min / 24 h cache, dedupe, filters, Call buttons. Tests: toPlaces filter/dedupe/sort property, cache key, mirror list.
- [x] 5. R5 predictions learn from logs (Home, Care, reminders). Tests: example + property (never backwards, clamped).
- [x] 6. R6 Adaption: retrieval index on dataset, stack `stack/hersafety-guide` (memory/self-improvement off), grounded attempts, language detection, Markdown stripping, source count; client shows instant offline answer then live answer (25 s cap). Deno tests 9/9; live test 6/6 safety checks.
- [ ] 7. Pull the 500 Adaption rows into the offline guide when Adaption's download endpoint is fixed (`windows/3-PULL-ADAPTION-AI.bat`; reported, id 656ba9e5).
- [ ] 8. Background live location for SafeWalk when the screen is off (expo-task-manager task + Android foreground service) — needs an APK build to test.
- [ ] 9. Translate Learn article bodies into 6 languages.
