# HerSafety: feature-by-feature review

For every feature, this covers how it works, how well it performs (with the evidence), its honest limits, what was improved in the 4 Dec review, and what comes next.

Evidence comes from:
- **60 Vitest/fast-check tests** (`npm test`);
- **9 Deno tests** for the AI function;
- **SQL tests** for live-share security;
- a **live Adaption test** against the real API (`docs/ADAPTION-LIVE-TEST.md`);
- **browser screenshots** of all 17 screens.

---

## 1. SOS (hold the button or shake 3 times)
- **How it works:**
  1. A 3-2-1 countdown with Cancel.
  2. The app gets her location.
  3. It starts a live share if Supabase is set up.
  4. It opens the SMS app pre-filled for her whole Safety Circle (WhatsApp if there's no circle).
  5. It shows Call 112 and 181.
- **How well it works:**
  - The shake detector fires only on 3 strong shakes within 1.5 s (property-tested: gentle movement never triggers it).
  - The SMS works with no internet, using a plain Google Maps link.
  - The message always contains 112 (property-tested).
- **Improved:**
  - **Location is capped at 6 s.** A fresh GPS fix is used if it's quick; otherwise the last known position, with a notice that live sharing will update it. Before, an indoor fix could delay the SOS by 20–30 s.
  - **Loud alarm:** a spoken "Help! Call the police!" on repeat, in her language, with strong vibration.
  - The shake detector can no longer crash on devices without a motion sensor.
  - **Delivery status (sprint S1b, 6 Dec 2026).** One SOS is now a small state machine (`src/lib/sosState.ts`: idle → locating → alerting → delivered / partial / failed → ended; 12 tests, 3 of them properties). The SOS screen lists each contact as waiting, press Send, sent or not sent, with *Resend to …* per person, *I sent it*, and a checklist: circle messaged, 112 called, live link shared.
  - **Silent SOS** now does what the setting says: no haptics, no countdown screen, no loud-alarm button, and the power-button trigger neither vibrates nor makes a sound.
  - **More ways to start it (Android, installed app):** a Quick Settings tile and an SOS button on the always-on notification, next to power button ×2. Each opens the same 3-second countdown.
  - **Practice SOS never dials 112.** The button ticks the checklist and says so.
  - Starting practice (or any trigger) a second time in one session now works; before, the second run was ignored.
- **Limits:** Android and iOS don't let an app send SMS silently, so she still presses Send. For the same reason "sent" means the message left through her SMS app — the app cannot see delivery reports and never asks for SMS permissions. The tile, the notification button and the native Silent SOS path are type-checked but not yet run on a phone. Volume follows her media volume.
- **Next:**
  - Background audio recording as evidence (needs a microphone permission and an APK build).
  - Repeat the SMS with an updated location every 5 minutes.

## 2. SafeWalk + safe route
- **How it works:**
  1. She types where she's going (free search: Photon, then Nominatim).
  2. Two free routers (OSRM foot + Valhalla pedestrian, which at night is told to prefer lit streets) give up to 5 different walking routes.
  3. One Overpass query fetches OpenStreetMap safety signals around them: main roads, `lit=yes` streets and street lamps, shops/bus stops/pharmacies, places usually open late, police, unlit tracks and paths.
  4. Each route gets a 0–100 score. **At night** light, main roads and late-open places count most and lonely paths are penalised; **by day** people and shops count most. The safest route within 1.5× (night) / 1.3× (day) of the fastest time is marked "Safest at night".
  5. She sees all routes on the map with plain reasons ("100% street-lit · 10 open late"), picks one, and the check-in timer is set from the route time.
  6. Her circle gets an SMS with the destination and live link; the family page draws the planned route.
  7. While walking: her dot on the route, km left, "Open directions in Maps" (follows the chosen route), "Are you OK?" if she is 120 m+ off the route for 45 s (family see a warning), "You have reached!" near the end.
  8. The old timer, backup notifications and automatic SOS still work, and a timer-only mode remains.
- **How well it works:**
  - Live test against the real free services (`windows/5-TEST-SAFE-ROUTE.bat` → `docs/SAFE-ROUTE-LIVE-TEST.md`): Pune ×2, Mumbai, plus two cities never queried before (Bengaluru, Delhi), day and night. Example: Mumbai Dadar → Shivaji Park at 10 PM recommended a 22-min route (78% main road, 43% lit, 18 places open late, score 71) over the 18-min fastest one (only 8% lit, score 58).
  - The live test found real problems, all fixed:
    1. When the free Overpass server was busy, routes looked like "no data" (score 10). Now the app says "Couldn't load safety data", hides scores and offers Try again.
    2. A first-time area takes 25–35 s on the free server and the app gave up at 25 s. Now each try waits up to 45 s inside a 75 s budget.
    3. Two of the three backup servers were broken (database errors) and the main one had an outage. Added `maps.mail.ru` (checked live, returned real Pune police stations) as the first server, for SafeWalk and Nearby help.
    4. The last area's safety data is kept for 30 min (slightly bigger area), so re-planning or Try again is instant.
    Result: safety data loaded on 8/10 trips, up from 3/6.
  - 24 tests for the route engine (distances, scoring, choice rules, off-route after 45 s asks once, GPS-accuracy slack, arrival, timer).
  - Headless-browser check of the full flow: search → 2 routes → night pick is the lit main road (94/100) over a shorter lonely lane (22/100) → live screen.
- **Limits:** OpenStreetMap coverage of street lights and shop hours varies by area; it is not crime data (the app says so). Free servers can be slow at busy times (Try again button).
- **Next:** background tracking with the screen off (APK only); an optional one-line Adaption "route brief" using only non-identifying route facts.

## 3. Live location page for family
- **How it works:**
  - The phone calls secure Supabase functions (start, update and stop live share).
  - Family open `docs/live/?t=token` (Leaflet + OpenStreetMap on GitHub Pages) and see the dot move every 15 s.
- **How well it works:**
  - The table has RLS on and **no direct access**: only the functions can touch it, and only with the phone's private secret.
  - Shares expire after 6 hours. SQL tests cover this.
- **Limits:** Supabase must be set up (see `docs/dev/prompts/KIRO-SUPABASE-SETUP.md`). Without it, the SMS falls back to a one-time map link.

## 4. Nearby help (free maps)
- **How it works:**
  - Overpass (OpenStreetMap data) finds police stations, hospitals and pharmacies within 3 km.
  - The map uses MapLibre in the APK, or a lightweight OSM tile map in Expo Go.
- **Improved:**
  - **3 free mirror servers**, 12 s timeout each.
  - **Caching:** reused for 10 min within a ~1 km area; a saved list is shown when offline (up to 24 h old, labelled as saved).
  - Duplicates removed (the same place mapped twice); nearest first (property-tested).
  - **Filter chips** (All / Police / Hospitals / Pharmacies) and **Call** buttons where OSM has a phone number.
- **Limits:** OSM coverage varies in small towns, and phone numbers are often missing. The helplines below the map always work.

## 5. Period care: calendar, log, insights and predictions
- **How it works:**
  - She logs flow, cramps and mood; everything stays on the phone (AsyncStorage).
  - The calendar shows logged, predicted, fertile and ovulation days.
  - Insights flag cycles over 35 or under 21 days, frequent heavy flow and severe cramps, as "see a doctor", never as a diagnosis.
- **Improved:** **predictions learn.** After she logs periods, Home, Care and the reminders use her latest logged start, her real average cycle and her real period length. They never move backwards, and the lengths stay within a safe range (property-tested).
- **Limits:** predictions are estimates, especially with irregular cycles or PCOS. The app says so.

## 6. Ask HerSafety (Adaption AI)
- **How it works now:**
  1. **Instant offline answer** from the built-in guide (25 hand-checked answers: English, Hindi, Marathi and Hinglish).
  2. **The live Adaption answer then replaces it.** The question goes to the Adaption stack `stack/hersafety-guide` (qwen3.5-397b, memory OFF, self-improvement OFF) with **`file_search` over our dataset**: 500 India-specific Q&A rows, indexed for search.
  3. If that fails, the backup order is: qwen with search, then gemma, then qwen.
  4. If danger words appear, Call 112 always shows.
- **How well it works (live test, 4 Dec):**
  - First run: **6/6** safety checks; median 15 s; every answer grounded in 1–2 dataset rows.
  - The test also found real bugs: an English question answered in Hindi, Markdown in answers, a Hindi question detected as Marathi, "११२" written in Devanagari digits, and 1930 missing once.
  - **All of these were fixed:** language detection by script, whole-word Marathi markers and Hinglish; Markdown stripped; digits forced to 0–9; a helpline mapping for each situation. **Rerun after the fixes: 6/6 passed every safety and language check** (English, Hindi and Marathi answers; plain text; 1930 included; 2 grounding rows each; median 13.9 s). Full table: `docs/ADAPTION-LIVE-TEST.md`.
- **Speed:** live answers take 10–17 s, so the app shows the offline answer at once and gives up on the live answer after 25 s.
- **Privacy:** only the question, her life stage and her app language are sent. `store:false`, no logging, and the key lives only in Supabase secrets.
- **Limits:** the live answer needs internet and Supabase. Adaption's dataset download currently returns HTTP 500 (reported), so the 500 rows can't be copied into the offline guide yet.

## 7. Discreet mode
- **How it works:**
  - The app opens as a real calculator, and only her PIN followed by "=" opens HerSafety.
  - It locks again after 2 minutes in the background.
  - The PIN is stored in expo-secure-store (Android Keystore / iOS Keychain).
- **How well it works:**
  - The calculator never crashes on any input and handles precedence correctly.
  - Only the exact PIN unlocks (property-tested).

## 8. Incident diary
- **How it works:** private notes with an automatic date, time (IST) and optional location, shared as text through the phone's share sheet.
- **Next:** PDF export, and an evidence hash to support a Section 63 BSA certificate.

## 9. Guardian Network (demo)
- **What it shows:**
  - The full flow: request, approximate area, accept or decline, then exact location and 112.
  - Misuse reporting, and hidden for teens.
- **Circle invites (S2-lite, 6 Dec 2026):** *Tell them* on each contact opens the share sheet with a short invite in her language plus the privacy page; *What they receive* shows the real SOS text with sample coordinates, marked EXAMPLE. No backend: nothing is sent by the app itself, and there are no acknowledgements yet.
- **Honest limit:** the guardians are sample people. A real launch needs DigiLocker ID checks, moderation and push alerts.

## 10. Fake call, helplines, Learn, reminders, 6 languages
- **Fake call:** vibration plus a spoken voice.
- **Helplines:** built into the app, so they work offline.
- **Learn:** 8 articles.
- **Reminders:** local notifications for water and a period heads-up.
- **Languages:** 6, and a test checks that every key exists in every language.

---

## Free resources used (₹0)
| Need | Free resource |
|---|---|
| Maps | OpenStreetMap tiles, MapLibre, Leaflet |
| Nearby places | Overpass API (3 public mirrors) |
| Walking routes (next) | OSRM demo server / OpenRouteService free key |
| Database, live share, AI function | Supabase free plan |
| Family live page | GitHub Pages |
| App builds | Expo Go, EAS Build free tier |
| AI | Adaption credits (dataset, index and stack were created with the connector) |
| SMS, calls, notifications, speech, vibration | Built into the phone (expo-sms, tel:, expo-notifications, expo-speech, Vibration) |
| Testing | Vitest, fast-check, Deno, Playwright |

## How Kiro is used
- **Specs 01–08:**
  - Spec 08 (`feature-hardening`) records this whole review: requirements → design → tasks.
  - Each task has a matching test.
- **Steering files:**
  - `quality-bar.md` sets speed limits and rules for every feature.
  - `safety-and-privacy.md` sets the safety rules that every safety screen must follow.
- **Hooks:**
  - tests re-run when logic changes;
  - safety screens are reviewed against the safety rules;
  - translations are kept in sync.
- **MCP:** Figma, Supabase, Context7 and Playwright.
