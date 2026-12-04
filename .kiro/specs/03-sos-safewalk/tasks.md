# Tasks
- [x] 1. `src/lib/sos.ts`: buildSosMessage(), smsLink(numbers, text), shakeDetector(threshold). Property test: message always contains coordinates and "112".
- [x] 2. Supabase migration `live_shares` (tested on Postgres 16; secure RPC, no direct table access; `supabase/tests/`) (id uuid, token, lat, lon, updated_at, expires_at) with RLS: insert/update by owner, public read by token only.
- [x] 3. Tiny public web page (`docs/live/index.html`, GitHub Pages) `/live/:token` (Supabase-hosted or Vercel) showing the moving dot on an OpenStreetMap so family can open the SMS link in any browser.
- [x] 4. Screen 26 SOS Countdown + 27 SOS Active (hold, shake, cancel, SMS circle, call 112).
- [~] 5. SafeWalk: timer check-in, start SMS with location, "Are you OK?" 60 s, auto-SOS — done in `src/app/safewalk.tsx` + `src/lib/safewalk.ts` (property-tested). Live link + 15 s updates while the screen is open: DONE (`src/lib/useLiveShare.ts`). Still to add: destination search, route line, sharing with the screen off (expo-task-manager).
- [x] 6. Screen 30 Fake Call (vibration + voice). Ringtone still to add.
- [x] 7. Safety tab links SafeWalk, Fake call, Nearby help, helplines.
