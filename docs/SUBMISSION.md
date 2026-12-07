# HerSafety: Devpost submission (SLAY HACKS 2026)

**Name:** Her Safety
**Tagline:** Power-button SOS that works on a locked phone, a Guardian Network of verified women nearby, and private period care, in 6 Indian languages.

**Built with:** expo, react-native, typescript, kotlin, android, expo-router, supabase, postgresql, deno, adaption, openstreetmap, maplibre, leaflet, overpass-api, eas, vitest, fast-check, kiro, cursor, figma

**Links**
- Source: https://github.com/yashhhYB/hersafety1
- Android APK (EAS build page, Install/Download): https://expo.dev/accounts/yashhhyb/projects/hersafety/builds/a6798cb4-542b-4b98-84eb-b244b43b799f
- Gallery images: `docs/screenshots/` (1500×1000, 3:2)

---

## Inspiration

India recorded **4,48,211 crimes against women in 2023** (NCRB), and **77% of women who faced violence never sought help** (NFHS-5).

Most safety apps expect a frightened woman to unlock her phone, open the app and find a button, which is the one thing she can't do in that moment. So they sit unopened. Period apps, on the other hand, are opened every day, yet they hold her most private data and many women don't trust them with it. In August 2025 a US jury found Meta liable over data from the Flo period app.

We saw two halves of the same life split across two apps that never talk to each other, and neither speaks Hindi, Marathi, Tamil, Bengali or Telugu. So we built **one private app she opens every day for her cycle**, where help is a press of the power button away, even when the phone is locked in her pocket.

## What it does

**HerSafety is personal safety and period care in one private app, in 6 Indian languages.**

### 🆘 Safety
- **Power button ×2 SOS, even on a locked phone.** Off-on-off-on within 1.6 seconds starts a 3-2-1 countdown over the lock screen, with Cancel. No unlocking, no shaking, no hunting for a button. A Quick Settings tile, an SOS button on the notification, hold-to-SOS and **Silent SOS** are backups.
- **SOS active screen.** A pre-filled SMS with a live map link goes to up to 5 people. She sees who it reached and can resend to anyone, and **Call 112** is one tap. It still works with no internet (plain map link).
- **Practice SOS.** Sends a message clearly marked TEST and never dials 112, so she and her family trust it before they need it.
- **SafeWalk.** Picks the *safest* route, not the fastest. It scores real streets with free OpenStreetMap data (lit main roads, shops open late, police posts). Family watch a live map; if she leaves the route the app asks "Are you OK?", and no answer starts SOS.
- **Nearby help and offline helplines.** Police, hospitals and pharmacies on a free map, plus 112, 181, NCW, 1930 and Tele-MANAS built into the app.

### 🛡️ The Guardian Network (what makes HerSafety different)
Family can be across the city. A **verified woman a few hundred metres away** can be there in minutes. Women nearby pledge to help. When someone presses SOS:
1. Her circle and 112 are always alerted first.
2. The **3 nearest guardians see only her rough area, never her name**.
3. One accepts, meets her somewhere public, and stays until help arrives. Numbers are masked both ways.

Guardians verify ID, complete training and take a pledge. Misuse can be reported, and teens never appear as guardians or are matched with strangers.

### 🌸 Period care
- Cycle ring and phase, calendar, and a 2-tap daily log.
- **16 guided relief routines** with timers: cramps (heat timer and stretches), mood swings (2-minute calm breath), water tracker, and workouts for each cycle phase.
- Insights suggest a doctor visit for worrying patterns, and never diagnose.

### ✨ Ask HerSafety (Adaption AI)
Private answers in her language to the questions she can't ask anyone, grounded in 500 checked India-specific answers. With "use today's log" it personalises the answer from her cycle day and symptoms, but **never sees her name or location**.

### 🤰 And more
**Expecting mode** (week, danger signs, safest route to her hospital, and SOS messages that say she is pregnant), a **calculator disguise** for shared phones, no account, one-tap "delete all my data", and every screen in **English, हिन्दी, मराठी, தமிழ், বাংলা and తెలుగు**.

## How we built it

**App.** Expo SDK 58 + React Native + TypeScript with Expo Router: one codebase for Android and iPhone. A custom design system (tokens, type scale, illustrations) was designed first and then ported screen by screen, responsive from 360 px phones up.

**Native Android module (Kotlin).** Phones don't let apps read the power button directly. Our `modules/sos-gesture` foreground service listens for `SCREEN_OFF`/`SCREEN_ON` and recognises four toggles within 1.6 s, with a 120 ms debounce and a 15 s cooldown. It then fires a full-screen intent (`showWhenLocked`, `turnScreenOn`, set by our config plugin) that opens the countdown over the lock screen. A boot receiver restarts it, and a TileService adds the Quick Settings tile.

**Adaption AI: responsible by design.**
1. **Invented dataset.** With Adaption's Adaptive Data we generated a 500-row India-specific women's health and safety Q&A set, with Hindi, Marathi, Tamil, Bengali and Telugu translations. Adaption's evaluation graded it **B (7.2/10)**. Every answer names the right Indian helpline and never diagnoses.
2. **Retrieval + stack.** We indexed the dataset and built the stack `stack/hersafety-guide`, which answers with hybrid `file_search` over it, so answers are grounded in checked content and report how many sources they used. Memory and self-improvement are off.
3. **Supabase Edge Function `ask`.** It is JWT-protected and rate-limited. It detects the answer language (scripts, Marathi markers, Hinglish), adds an optional anonymous "today" context (≤ 600 characters: cycle day, phase, symptoms), sends `store: false`, and falls back to other models if the stack is down.
4. **In the app.** An instant offline answer from the built-in guide, replaced by the live grounded answer when it arrives. Danger words in any of the 6 languages always add a Call 112 button.

**Backend.** Supabase. Live location shares go through RPC functions on a table with RLS on and no direct access, and expire after 6 hours. The family's live page is a static Leaflet + OpenStreetMap page.

**Maps.** MapLibre, OpenStreetMap tiles and the Overpass API. They are free and need no Google key, so the app can stay free.

**Process.** We used Kiro specs (EARS requirements, task lists), steering and hooks, and Cursor for sprints. There are **130 unit and property tests** (Vitest + fast-check), 9 Deno tests for the AI function, and live end-to-end tests against the real Adaption API (6/6 safety and language checks) and our backend (12/12). The APK is built with EAS.

## Challenges we ran into

- **Detecting the power button on a locked phone.** Android gives apps no button event, so we inferred presses from screen on/off timing. We had to tune the window, debounce and cooldown so a pocket press triggers SOS but normal use never does, and then get the countdown to appear *over* the lock screen.
- **Being honest about SMS.** Android doesn't let an app send SMS silently. Instead of pretending, we open her SMS app pre-filled and show a clear per-person status with Resend, so "sent" never claims more than we know.
- **Grounding the AI without leaking her data.** We wanted personal answers ("why do I feel this way today?") while sending nothing that identifies her. The answer was a tiny anonymous context, `store: false`, and retrieval over a dataset we could check.
- **Six languages and four scripts**, offline matching included, with a test that fails if any screen is missing a string.
- **Designing a community feature that can't be abused.** The Guardian Network shows a rough area only, gets consent before anything exact, masks numbers, allows reporting and excludes teens.

## Accomplishments that we're proud of

- A **power-button SOS that works on a locked phone**, built as a real native module, not a mock.
- An AI that is **grounded, multilingual and private**: a dataset we invented and checked with Adaption, retrieval with sources, and nothing stored.
- The **Guardian Network** concept, which turns nearby women into the fastest help.
- A complete, installable Android app in 6 languages with 130 passing tests, and a design that feels like a lifestyle app, not a panic button.

## What we learned

- In safety design, *"works in her pocket, offline, in her language"* matters more than any clever feature.
- Retrieval over a small, checked dataset is far more trustworthy for health questions than a bigger model on its own.
- Privacy is a product feature: no account and on-device data made every other decision simpler.
- Being honest in the UI about what the phone can and can't do builds more trust than overpromising.

## What's next for Her Safety

- A **live Guardian Network** with DigiLocker ID verification, moderation and push alerts, piloted first on a college campus.
- A **doctor and counsellor review** of all health content.
- **Hindi voice SOS** and wearable triggers.
- Partnerships with **NGOs and One Stop Centres**, then a Play Store launch.
