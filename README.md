<p align="center">
  <img src="docs/screenshots/01-cover.png" alt="HerSafety: personal safety and period care in one private app" width="100%">
</p>

# HerSafety 🛡️🌙

**Personal safety and period care in one private app, in 6 Indian languages.**
Press the power button twice on a locked phone and her circle gets her live location. The rest of the time, it is the period-care app she opens every day.

[▶ Demo video](#demo) · [📲 Android APK](https://expo.dev/accounts/yashhhyb/projects/hersafety/builds/a6798cb4-542b-4b98-84eb-b244b43b799f) · [🏆 SLAY HACKS 2026](https://slayy-hacks.devpost.com/) · MIT licence

---

## Why

- India recorded **4,48,211 crimes against women in 2023** (NCRB), and **77% of women who faced violence never sought help** (NFHS-5).
- Safety apps expect her to unlock the phone and find a button in the worst moment of her life, so they are installed and never opened.
- Period apps hold her most private data, and some have been caught sharing it (in August 2025 a US jury found Meta liable over Flo app data).
- Almost none of them work in Hindi, Marathi, Tamil, Bengali or Telugu.

HerSafety puts both halves of her life in **one app she already opens every day**, so help is one press away when she needs it, and her health data never leaves her phone.

## What it does

| | Feature | How it works |
|---|---|---|
| 🆘 | **Power button ×2 SOS** | Works on a locked phone, from a pocket. A native Kotlin foreground service detects screen off → on → off → on within 1.6 s, then shows a 3-2-1 countdown over the lock screen with Cancel. Also a Quick Settings tile, an SOS button on the notification, hold-to-SOS, and Silent SOS. |
| 📍 | **SOS active** | Pre-filled SMS to up to 5 people with a live map link, a per-person status (waiting → sent) with Resend, one-tap **Call 112**, and a checklist. Works with no internet (plain map link). |
| 🧪 | **Practice SOS** | Sends a message clearly marked TEST and never dials 112, so she trusts it before she needs it. |
| 🚶‍♀️ | **SafeWalk** | Scores real walking routes with free OpenStreetMap data (main roads, street lights, shops open late, police) and at night picks the lit, busy road. Family follow a live map; leaving the route asks "Are you OK?", and no answer starts SOS. |
| 🛡️ | **Guardian Network** | Verified women nearby who have pledged to help. On SOS the 3 nearest see only her rough area, never her name; one accepts and meets her somewhere public. Masked numbers, misuse reporting, hidden for teens. *(Demo with sample guardians; see limits.)* |
| 🌸 | **Period care** | Cycle ring and phase, calendar, a 2-tap daily log, and insights that suggest a doctor visit for worrying patterns (never a diagnosis). |
| 🧘 | **16 relief routines** | Cramps (heat timer, stretches), mood swings (2-minute calm breath, Tele-MANAS 14416), water tracker, and workouts matched to each cycle phase. |
| ✨ | **Ask HerSafety (Adaption AI)** | Private answers in 6 languages, grounded in 500 checked India-specific answers. Optional "use today's log" sends only cycle day and symptoms, never her name or location. Danger words always show Call 112. |
| 🤰 | **Expecting mode** | Week and trimester, WHO danger signs with one-tap SOS, safest route to her hospital; SOS messages say she is pregnant. |
| 🧮 | **Discreet mode** | Opens as a working calculator; only her PIN + "=" opens HerSafety. |
| 🌐 | **6 languages** | English, हिन्दी, मराठी, தமிழ், বাংলা, తెలుగు. A test fails if any screen is missing a string. |
| 🔒 | **Privacy** | No account. Health data stays on the phone. Live shares expire after 6 hours. AI questions are never stored. One tap deletes everything. |

<p align="center">
  <img src="docs/screenshots/02-power-sos.png" width="49%"> <img src="docs/screenshots/07-guardians.png" width="49%">
  <img src="docs/screenshots/04-safewalk.png" width="49%"> <img src="docs/screenshots/05-period-care.png" width="49%">
  <img src="docs/screenshots/06-ask.png" width="49%"> <img src="docs/screenshots/08-every-her.png" width="49%">
</p>

## How AI is used (Adaption)

1. **Dataset.** With Adaption's Adaptive Data (Invent) we generated an India-specific women's health and safety Q&A set: 500 rows, with Hindi, Marathi, Tamil, Bengali and Telugu translations. Adaption's own evaluation graded it **B, 7.2/10**. Every answer names the right Indian helpline and never diagnoses. Dataset `ee0e0119-0404-4fe8-81a9-4dd58b05dc2f`.
2. **Retrieval + stack.** The dataset is indexed, and the inference stack `stack/hersafety-guide` answers with `file_search` over it (hybrid search), with memory and self-improvement off, so answers are grounded in checked content and report how many sources they used.
3. **Edge Function** (`supabase/functions/ask`, JWT-protected, rate-limited). It picks the answer language (script detection, Marathi markers, Hinglish), passes an optional anonymous "today" context (≤ 600 characters: cycle day, phase, logged symptoms), sends `store: false`, strips Markdown, and falls back to other models if the stack is down.
4. **In the app.** An instant offline answer from the built-in guide, replaced by the live grounded answer when it arrives (25 s cap). Danger words in 6 languages always add Call 112.

Tested against the live API: `scripts/test-adaption-live.mjs` (6/6 safety and language checks) and `scripts/test-backend.mjs` (12/12 end-to-end).

<p align="center"><img src="docs/screenshots/10-architecture.png" width="100%"></p>

## Tech

- **App:** Expo SDK 58, React Native, TypeScript, Expo Router. One codebase for Android and iPhone.
- **Native Android module** (`modules/sos-gesture`, Kotlin): foreground service for power ×2, full-screen intent over the lock screen, Quick Settings tile, boot receiver; config plugin `plugins/withSosGesture.js`.
- **Backend:** Supabase. Live shares go through RPC functions on a table with RLS on and no direct access; the AI runs as an Edge Function.
- **Maps (all free):** MapLibre + OpenStreetMap tiles, Overpass for nearby places, Leaflet for the family's live page (`docs/live/`).
- **On the phone:** expo-sms, expo-location, expo-sensors, expo-haptics, expo-speech (fake call), expo-notifications.
- **Quality:** 130 unit and property tests (Vitest + fast-check), 9 Deno tests for the AI function, live API tests.
- **Built with** Kiro (specs, steering and hooks in `.kiro/`) and Cursor (rules in `.cursor/`).

## Run it

```bash
npm install
npx tsc --noEmit        # typecheck
npm test                # 130 unit & property tests
npx expo start --go     # quick look with Expo Go
npx eas-cli build -p android --profile preview   # installable APK
```

Copy `.env.example` to `.env` and fill in your own Supabase URL and anon key. The Adaption key lives only in Supabase secrets, never in the app or the repo. Supabase setup: `docs/dev/prompts/KIRO-SUPABASE-SETUP.md`.

**Expo Go or the APK?** Expo Go runs everything written in JavaScript. Power ×2, the Quick Settings tile and the notification SOS button live in the native module, so they need the APK. In Expo Go those rows say "Available in the installed app".

**Try the headline feature:** install the APK → SOS → *Ways to start SOS* → turn on **Power button ×2** → run **Practice SOS** first.

Windows helper scripts (setup, build, test, push) are in [`windows/`](windows/).

## Demo

3-minute trailer: see the video on the Devpost page. Script: [`docs/DEMO-SCRIPT.md`](docs/DEMO-SCRIPT.md).

## Repository map

```
src/app/            screens (Expo Router): tabs, SOS, SafeWalk, care topics, guardians, ask
src/lib/            logic: cycle, pregnancy, SOS state, relief routines, i18n (6 languages)
src/components/     UI kit and illustrations
modules/sos-gesture native Android module (Kotlin)
plugins/            Expo config plugin for the SOS gesture
supabase/           Edge Function `ask` + SQL migrations
scripts/            live tests (Adaption, backend, safe route)
docs/               demo script, feature review, live family page, privacy policy, screenshots
.kiro/  .cursor/    specs, steering, hooks and rules used to build it
windows/            double-click scripts for setup, build and push
```

## Honest limits

- The **Guardian Network is a demo** with sample guardians. A real launch needs ID verification (DigiLocker), moderation and push alerts.
- A phone app cannot send SMS silently: HerSafety opens the SMS app pre-filled and she presses Send, so "sent" means it left her SMS app, not that it was delivered.
- Power ×2, the tile and the notification button are Android only and need the installed app.
- Health text is general information, not medical advice, and needs a doctor's review before launch.

## What's next

Verified Guardian Network with DigiLocker and moderation · doctor review of all health content · Hindi voice SOS · partnerships with NGOs and One Stop Centres · Play Store release.

## Licence

MIT. Built for SLAY HACKS 2026.
