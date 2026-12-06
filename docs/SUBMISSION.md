# HerSafety: Devpost submission (copy and paste)

**Tagline (under 200 characters):** Period care and personal safety in one private app, in 6 Indian languages. SOS by shake, SafeWalk check-ins, free maps, an offline AI guide, and a calculator disguise.

## Inspiration
- India recorded 4,48,211 crimes against women in 2023 (NCRB), and 77% of women who faced violence never sought help (NFHS-5).
- Period apps have been caught sharing intimate data: in August 2025 a US jury found Meta liable over Flo app data.
- Women told us they keep two apps: a period tracker they don't trust, and a safety app they never open. We wanted **one app she opens every day for her cycle**, so that safety is already one tap away when she needs it.

## What it does
- **SOS:** hold the button or shake the phone 3 times. A 3-2-1 countdown (with Cancel) leads to an SMS to her Safety Circle with a live tracking link, plus Call 112. It works offline.
- **SafeWalk with a safe route:** she types where she's going; the app scores real walking routes with free OpenStreetMap data (main roads, street lights, shops open late, police) and at night recommends the busy, lit road, even if it is a little longer. Family see the planned route live; if she leaves it, the app asks "Are you OK?". No check-in → SOS automatically after 60 seconds.
- **Nearby help:** police, hospitals and pharmacies on a free OpenStreetMap, with one-tap directions.
- **Discreet mode:** the app opens as a real calculator, and only her PIN then "=" reveals HerSafety.
- **Incident diary:** time-stamped, private notes she can share with police, NCW or a lawyer.
- **Period care:** cycle ring, calendar, daily log and Insights. Insights flag patterns worth a doctor visit (PCOS, anaemia, endometriosis), with life-stage modes from teen to menopause.
- **Ask HerSafety (Adaption AI):** answers in 6 languages; danger words always surface Call 112.
- **Guardian Network (demo):** verified women nearby who help each other, with approximate location until she accepts and misuse reporting.
- Offline helplines (112, 181, NCW, 1930, Tele-MANAS), 8 Learn articles, gentle reminders, and one-tap "Delete all my data".

## How we built it
- **Expo SDK 58 + React Native**: one codebase for Android and iPhone.
- **Free maps:** MapLibre with OpenStreetMap tiles; Overpass for nearby places; Leaflet for the family's live page on GitHub Pages.
- **Supabase:** live shares through secure RPC functions on a table with RLS on and no direct access; the AI runs as an Edge Function.
- **Adaption:**
  - We used Adaptive Data to invent an India-specific women's health and safety Q&A dataset (500 rows including Hindi, Marathi, Tamil, Bengali and Telugu translations; Adaption's evaluation gave it B, 7.2/10).
  - We built a retrieval index on it and an inference stack (`stack/hersafety-guide`, memory and self-improvement off), so every live answer is grounded in checked content with `file_search` and cites its sources.
  - Tested against the real API: 6/6 safety and language checks (`docs/ADAPTION-LIVE-TEST.md`).
  - An offline matcher handles Indian scripts, so she gets an answer with no signal.
- **Kiro:**
  - 7 specs in EARS format, with task lists.
  - Steering files for product, tech, design and safety rules.
  - 3 hooks: re-run tests, check safety screens, and keep languages in sync.
  - MCP servers: Figma, Supabase, Context7 and Playwright.
- **Tests:** 60 unit and property tests (fast-check), 9 Deno tests for the AI function, a live Adaption test, SQL tests for the live-share security, and screenshots of every screen in a browser.

## Challenges
- Making SOS work with **no internet**: an SMS with GPS coordinates, and helplines built into the app.
- Matching questions across Devanagari, Tamil, Bengali, Telugu and Hinglish offline.
- Designing a **community feature that can't be abused**: approximate location only, consent before sharing an exact one, reporting, and no access for teens.

## Accomplishments
- A full app in 6 languages, with privacy by default: health data never leaves the phone.
- A calculator disguise built for women whose phones are checked at home.

## What we learned
- In safety design, "works offline and in her language" matters more than any clever feature.

## What's next
- ID-verified Guardian Network (DigiLocker) with moderation.
- A doctor review of all health text.
- Hindi voice SOS, and partnerships with NGOs and One Stop Centres.

## Built with
expo, react-native, typescript, supabase, postgresql, adaption, openstreetmap, maplibre, leaflet, overpass-api, kiro, fast-check, vitest, deno, figma

---
## Links for the submission form
- **GitHub (public, MIT, `/.kiro` inside):** https://github.com/yashhhYB/hersafety1
- **Android APK (EAS build page → Install / Download):** https://expo.dev/accounts/yashhhyb/projects/hersafety/builds/6e78852d-18bb-4767-b4c3-2b6fa2fe6032
- **Family live page (demo):** https://hersafety-pages.vercel.app/live/
- **Privacy policy:** https://hersafety-pages.vercel.app/privacy
- **Backend:** Supabase project in Mumbai (`ask` edge function → Adaption AI; live-share RPCs). Live test: `docs/BACKEND-LIVE-TEST.md`.

## Kiroween notes
- The `/.kiro` folder is in the repo: specs, steering, hooks and MCP settings.
- License: MIT, in the repo root.
- Category idea: **"Frankenstein"**. We stitched together a period tracker, a safety app, a community network and an AI guide into one creature that works offline.

## SLAY HACKS notes
- **Meaningful AI:** an Adaption-invented dataset, then a retrieval index, then a grounded inference stack, all tested live (6/6). The answer is shown instantly offline, then upgraded by the grounded AI, with a multilingual danger-word safety layer.
- Built for women and girls, with privacy and consent at the core.

---
## 3-minute video script
| Time | Show on screen | Say |
|---|---|---|
| 0:00 | Black screen, stat text | "77% of Indian women who face violence never ask for help. And period apps sell our data." |
| 0:15 | Onboarding in Marathi | "HerSafety is one private app for her cycle and her safety, in 6 languages." |
| 0:35 | Home cycle ring, then Log today, then Calendar and Insights | "She opens it every day for her period. Insights suggest a doctor visit, without diagnosing." |
| 0:55 | Shake the phone, countdown, SMS opens | "When she's in danger: shake 3 times. Her circle gets her live location, and 112 is one tap." |
| 1:20 | SafeWalk: type "FC Road" at night → two routes, the lit main road marked "Safest at night" | "At night HerSafety picks the busy, lit road, even if it's two minutes longer." |
| 1:35 | Start → family live page shows the route; "Are you OK?" | "Her family sees the planned route. No reply? The SOS goes out by itself." |
| 1:40 | Second phone opens the live link | "Family sees her moving on a free map, with no app needed." |
| 1:55 | Safety tab: nearby police, Fake call, Incident diary | "Nearby help, a fake call to get away, and a private diary for evidence." |
| 2:15 | Settings, Discreet mode, app opens as a calculator | "If someone checks her phone, they see a calculator." |
| 2:30 | Ask HerSafety in Hindi, then a "following me" answer with 112 | "Adaption AI answers in her language, and always points to help." |
| 2:45 | Kiro: specs, hooks, tests passing | "Built in Kiro with specs, hooks and 60 tests. HerSafety: safety one tap away." |


## SLAY HACKS 2026 — how HerSafety maps to the judging criteria
Deadline on Devpost: 26 Dec 2026, 3:30 AM IST. Sponsors: Adaption, DevSwarm.

| Criterion | Where it shows in HerSafety |
|---|---|
| Innovation & creativity (30) | Power-button ×2 SOS that works on a locked phone (native screen-off/on detector), time-of-day safe routing on free OSM data, Guardian Network of verified women, period care + safety in one app for Indian women in 6 languages |
| Technical execution (30) | Expo SDK 58 + native Kotlin module + config plugin; Supabase (RLS, RPCs, Edge Functions); Adaption stack + indexed 500-row dataset with file_search grounding; 130 unit tests incl. property tests; Kiro specs 01–11 |
| Design & UX (20) | Design v3 implemented: token system, raised SOS tab, Home v3, relief routines with timers, illustrations, small-phone scaling, font-scale caps, 44-px targets |
| Presentation & impact (20) | Installable APK, live demo pages on Vercel, privacy policy, Play-ready config; demo video script in `docs/DEMO-SCRIPT.md` |
| AI integration & responsible use | Ask HerSafety: Adaption Responses API via `stack/hersafety-guide` with hybrid file_search over checked Indian content; `store:false`, no memory; anonymous "today" context (cycle day, log) only; Indian helplines enforced in the system prompt; offline fallback answers; rate-limited |
