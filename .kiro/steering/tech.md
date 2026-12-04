---
inclusion: always
---
# Tech stack — real Android + iPhone app, all free

| Need | Use | Notes |
|---|---|---|
| App framework | **Expo SDK 58 + React Native 0.88 + TypeScript** | One codebase → Android APK + iPhone app |
| Navigation | **Expo Router** (files in `src/app/`), Tabs for the 5 tabs | |
| Build / install | **EAS Build free tier** → APK link to install on any Android; iPhone via TestFlight later (needs Apple dev account) | `npx eas-cli build -p android --profile preview` |
| Quick testing | Development build (`--profile development`) + `npx expo start`; Expo Go works for everything except the map | |
| Styling | React Native StyleSheet with tokens in `src/theme.ts` | Fonts: @expo-google-fonts Bricolage Grotesque + Plus Jakarta Sans |
| Icons | **lucide-react-native**, strokeWidth 2 | Same line style everywhere |
| Maps | **MapLibre React Native + OpenStreetMap tiles** (`src/components/NearbyMap.tsx`) | Free, no Google key, no billing |
| Nearby police/hospital/pharmacy | **Overpass API** (`src/lib/nearby.ts`) | Free; cache 10 min, never poll |
| Walking route | OSRM demo server (hackathon) → OpenRouteService free key (launch) | |
| Address search | expo-location `geocodeAsync` (free, on device) or Nominatim (1 req/s) | |
| Location / SafeWalk in background | expo-location + expo-task-manager | Android foreground-service notification |
| SOS alerts | **expo-sms** (pre-filled SMS to whole Safety Circle, works with no internet), `tel:112`, WhatsApp fallback | |
| Shake to SOS | expo-sensors Accelerometer (`src/lib/useShakeToSos.ts`) | |
| Haptics / voice | expo-haptics, expo-speech | |
| Private data on phone | AsyncStorage (small settings), **expo-sqlite** (cycle logs), **expo-secure-store** (vault key/PIN), expo-local-authentication (fingerprint) | Never uploaded |
| Accounts, live location, guardians | **Supabase free** — Auth, Postgres + RLS, Realtime, Edge Functions | Supabase MCP is connected |
| AI | **Adaption** via Supabase Edge Function `supabase/functions/ask` | Key only as Supabase secret `ADAPTION_API_KEY` |
| Notifications | expo-notifications (local reminders + Expo push for guardian alerts) | Free |
| Languages | i18next + react-i18next + expo-localization; `src/locales/*.json` | en, hi, mr, ta, bn, te |
| Tests | **Vitest + fast-check property tests** for `src/lib`; Maestro for phone flows | Kiroween judges like property tests |

## Rules
- Read `AGENTS.md` (Expo's own rules): use `npx expo install <pkg>`, never hand-edit `android/` or `ios/`, check docs for SDK 58 before using an Expo API.
- After adding any native library, the app needs a new development build (Expo Go won't have it).
- Only `EXPO_PUBLIC_SUPABASE_URL` and `EXPO_PUBLIC_SUPABASE_ANON_KEY` may be in the app. Every other key lives in Supabase secrets.
- Run `npx tsc --noEmit` and `npm test` before saying a task is done.
- Tap targets ≥ 44 pt; works on small Android phones (360 dp wide).
