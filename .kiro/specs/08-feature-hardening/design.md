# Design — feature hardening

| Req | Module | Approach | Why this approach |
|---|---|---|---|
| R1 | `src/lib/sos.ts` `currentPosition(ms)`, `withTimeout` | Race `getCurrentPositionAsync(Balanced)` against a 6 s timer; fall back to `getLastKnownPositionAsync({maxAge: 10 min})`. Returns `{fresh}` flag. | Indoors a High-accuracy fix takes 20–30 s. Balanced (Wi-Fi/cell) is 1–3 s; live share refines later via `watchPositionAsync`. |
| R2 | `src/lib/alarm.ts` | `expo-speech` loop (onDone → speak again) + `Vibration.vibrate(pattern, true)`. | Zero new dependencies (both already in the app / React Native). Works in Expo Go. |
| R3 | `src/lib/safewalkNotify.ts`, root `_layout.tsx` listener | `expo-notifications` DATE triggers with fixed identifiers; `data.url` deep-links to `/safewalk` or `/sos?auto=1`. | OS delivers local notifications even if the JS app is killed; no server, free. Honest limit: SMS still needs her tap. |
| R4 | `src/lib/nearby.ts` | Mirror list loop + `AbortController` timeout; AsyncStorage cache keyed by `lat.toFixed(2),lon.toFixed(2)`; pure `toPlaces()` for filtering/dedupe/sort. | Overpass public servers are rate-limited and sometimes slow; mirrors are free and identical data. |
| R5 | `src/lib/logs.ts` `effectiveSettings`, `getEffectiveCycle` | Derive start/length from `periodStarts` + `averageCycle`; used by Home, Care, reminders. | Predictions improve every month without any server or account. |
| R6 | `supabase/functions/ask/index.ts`, `lang.ts`; `src/lib/ai.ts` `askLive`; `src/app/ask.tsx` | Attempts: stack+file_search → qwen+file_search → gemma → qwen. `detectLanguage()`; `plainText()`; `countSources()`. Client: offline first, live replaces, 25 s abort. | Live test showed 10–17 s latency, one wrong-language reply and Markdown in answers — each fixed and re-tested (`docs/ADAPTION-LIVE-TEST.md`). |

## Testing
- Vitest + fast-check: `src/lib/enhancements.test.ts`, `logs.test.ts` (learning predictions), `discreet.test.ts`, `kbseed.test.ts`.
- Deno: `supabase/functions/ask/index.test.ts` (grounding first, fallbacks, language, Markdown, store:false, rate limit).
- Live: `windows/4-TEST-ADAPTION-AI.bat` → `docs/ADAPTION-LIVE-TEST.md` (6 real questions, safety + language checks).
- Visual: Playwright screenshots of every screen from the web build.
