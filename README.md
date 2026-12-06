# HerSafety 🛡️🌙
**Period care and personal safety in one private app, in your language.** For every woman and girl in India: teens, mothers and women in menopause.

> India recorded **4,48,211 crimes against women in 2023** (NCRB). **77% of women who faced violence never sought help** (NFHS-5). **57% of women are anaemic** (NFHS-5). Meanwhile, period apps have been caught sharing intimate data. In August 2025 a US jury found Meta liable over Flo app data.
>
> HerSafety makes the first step to help a single tap. It works offline and in 6 languages, and it **keeps her cycle data on her phone**.

## Ship it
See `docs/RELEASE-CHECKLIST.md`: `6-PUBLISH-PAGES.bat` (family page + privacy policy on your Supabase), `7-TEST-BACKEND.bat` (end-to-end check), `8-BUILD-APK.bat`, `9-BUILD-PLAYSTORE.bat`.

## What it does
| | |
|---|---|
| 🚨 **SOS** | Hold the button for a 3-2-1 countdown (with Cancel). Her SMS app opens with a message for her Safety Circle carrying a **live tracking link**, next to a big **Call 112** button. Works without internet: the message falls back to a plain map link. |
| ⚡ **Ways to start SOS** | **Power button ×2**, even on a locked phone; a **Quick Settings tile**; an SOS button on the always-on notification; shake 3 times (advanced, off by default); and a guide to the phone's own Emergency SOS. **Silent SOS** skips the sound and the countdown. The power button, tile and notification need the installed Android app, not Expo Go. |
| ✅ **Delivery status** | The SOS screen lists each contact as waiting, press Send, sent or not sent, with **Resend to …** on every row and a checklist: circle messaged, 112 called, live link shared. "Sent" means the message left through her SMS app; the app cannot see delivery reports. |
| 🧪 **Practice SOS** | A rehearsal that sends a message clearly marked TEST and never dials 112, so she and her circle know what to expect. |
| 🚶‍♀️ **SafeWalk + safe route** | She types where she's going. The app compares real walking routes using free OpenStreetMap data (main roads, street lights, shops open late, police) and **at night picks the busy, lit road even if it's a little longer**. Her circle gets a live link showing the planned route; if she leaves it, the app asks *"Are you OK?"*. No check-in → automatic SOS. |
| 🗺️ **Nearby help** | Police stations, hospitals and pharmacies near her on a **free OpenStreetMap** (Overpass API), with a one-tap "Go" button. |
| 📞 **Helplines offline** | 112, 181, NCW WhatsApp, 1930 cyber crime, Tele-MANAS 14416, SHe-Box and StopNCII. They're built into the app, so they work with no internet. |
| 🤝 **Safety Circle + Guardian Network** | Up to 5 trusted people. **Tell them** shares a short invite explaining what an SOS from her means, and **What they receive** shows the exact message as an example. The Guardian Network (a demo) lets verified women nearby help each other. Guardians see only her approximate area until she accepts, can be reported for misuse, and are hidden for teens. |
| 📅 **Period care** | Cycle ring, calendar (logged, predicted and fertile days), daily log (flow, cramps, mood, symptoms) and Insights. Insights suggest a doctor visit for long or short cycles, frequent heavy flow or severe cramps, and never diagnose. Also a water tracker. |
| 🧘 **Relief routines** | 16 routines with timed steps and a "why this helps" note: cramp stretches, heat and breathing, grounding, wind-down for sleep, and movement for each cycle phase. **Relief for today** picks from what she logged. |
| 🤰 **Expecting mode** | Week and trimester from her due date, WHO danger signs with one-tap SOS, the safest route to her hospital, tips after birth, and a maternity filter in Nearby help. SOS messages say she is pregnant and how many weeks. |
| 👩‍👧 **Every life stage** | Teen, young adult, married, trying to conceive, pregnant, new mother and menopause, each with its own Home mode. |
| 💬 **Ask HerSafety (Adaption AI)** | Private Q&A in any of the 6 languages. It answers offline from a built-in **Adaption-generated** knowledge base, or live through the Adaption model. **Ask about today** adds only her cycle day and today's log, never her name or location. Danger words always bring up Call 112. |
| 📚 **Learn** | Short articles: pads and cups, PCOS, anaemia, endometriosis, menopause, safer cabs, online blackmail, and her rights under the DV Act, POSH and Zero FIR. |
| 🌐 **6 languages** | English, हिन्दी, मराठी, தமிழ், বাংলা, తెలుగు. A test checks that every screen is complete in every language. |
| 🧮 **Discreet mode** | The app can open as a **real working calculator**. Only her PIN followed by "=" opens HerSafety, so someone checking her phone sees a calculator. It locks again after 2 minutes in the background. |
| 📓 **Incident diary** | Private notes with automatic date, time (IST) and optional location. She can share them as text with police, NCW or a lawyer when she's ready. |
| 🌙 **Late-night card** | After 8 PM, Home offers SafeWalk and Fake call first. |
| 🔒 **Privacy** | Health data stays on the phone. Live sharing needs no account and expires after 6 hours. AI questions are never stored. "Delete all my data" wipes everything in one tap. |

## How AI is used (Adaption)
1. **Adaptive Data, Invent.** We generated an India-specific instruction dataset: 500 rows including Hindi, Marathi, Tamil, Bengali and Telugu translations. Adaption's own evaluation graded it **B, 7.2/10**. It covers periods, PCOS, anaemia, pregnancy, menopause, street safety, domestic violence and cyber harassment. Every answer gives the right Indian helpline and never diagnoses. Dataset `ee0e0119-0404-4fe8-81a9-4dd58b05dc2f`.
2. **Retrieval index plus an inference stack.** The dataset is indexed for search, and the stack `stack/hersafety-guide` runs qwen3.5-397b with **memory OFF and self-improvement OFF**. Each question uses `file_search` over the dataset, so answers are **grounded in checked content and cite their sources**.
3. **Edge Function** (`supabase/functions/ask`). The order of attempts is: the grounded stack, then qwen with search, then gemma, then qwen. It also:
   - tells the model which language to answer in (script detection, Marathi markers and Hinglish);
   - strips Markdown;
   - returns how many dataset sources were used;
   - sends nothing that identifies her (`store:false`, the question only, rate-limited).
4. **App:** an instant offline answer from the built-in guide, replaced by the live grounded answer when it arrives (capped at 25 s). Danger words in 6 languages always add Call 112.
5. **Tested against the real API:** `4-TEST-ADAPTION-AI.bat` produces `docs/ADAPTION-LIVE-TEST.md`. The latest run passed **6/6 safety and language checks**.

## Built with Kiro
- **Specs:** `.kiro/specs/01…07`. Requirements are in EARS format, and each task list shows what is done and what is left.
- **Steering:** `.kiro/steering/`, covering product, tech, folder structure, design tokens from Figma, and **safety and privacy rules** that every safety screen must follow.
- **Hooks:**
  - re-run the tests whenever logic changes;
  - check safety screens against the safety rules;
  - keep all 6 languages in sync.
- **MCP:** Figma (design), Supabase (database and functions), Context7 (docs) and Playwright.
- **Property-based tests (fast-check)** cover the discreet calculator (it never crashes, and only the exact PIN unlocks), cycle maths, the calendar, period starts, the SafeWalk state machine, the shake detector, SOS messages, live links, reminder dates, the knowledge-base matcher and translation completeness.

## Tech (all free)
- **App:** Expo SDK 58 and React Native (Android and iPhone from one codebase), with Expo Router.
- **Maps:** MapLibre with OpenStreetMap tiles; in Expo Go, a lightweight map built from OSM tiles. Nearby places come from Overpass.
- **Backend:** Supabase. Live shares go through secure RPC functions on a table with RLS on and no direct access. The AI runs as an Edge Function.
- **Live page for family:** a static Leaflet page hosted on GitHub Pages (`docs/live/`).
- **On the phone:** expo-sms, expo-location, expo-sensors (shake), expo-haptics, expo-speech (fake call) and expo-notifications (gentle reminders).
- **Native Android module** (`modules/sos-gesture`, Kotlin): a foreground service that detects power button ×2 from screen off/on events, a Quick Settings tile, and a config plugin so the countdown shows over the lock screen.

## Run it
```bash
npm install
npx tsc --noEmit                                      # typecheck
npm test                                              # 130 unit & property tests
npx -y deno test --allow-env supabase/functions/ask   # 9 AI function tests
4-TEST-ADAPTION-AI.bat                                # live Adaption test (needs key in .env)
npx expo start --go                                   # quick look: scan the QR with Expo Go
npx eas-cli build -p android --profile preview        # installable APK (same as 8-BUILD-APK.bat)
```
**Expo Go or an installed build?** Expo Go runs everything written in JavaScript: SOS with the hold button, practice mode, delivery status, SafeWalk, period care, relief routines and Ask HerSafety. Three triggers live in a native Android module (`modules/sos-gesture`) and **need an EAS or development build**: power button ×2, the Quick Settings tile, and the SOS button on the always-on notification. In Expo Go those rows say "Available in the installed app" and nothing crashes.

To try them: run `8-BUILD-APK.bat`, install the APK, then open SOS → *Ways to start SOS* and turn on **Power button ×2**. Add the tile by swiping down, tapping the pencil, and dragging **HerSafety SOS** into the panel. Use *Practice SOS* first. The 3-minute demo script is in `docs/DEMO-SCRIPT.md`.

Turning on Supabase takes about 15 minutes; see `prompts/KIRO-SUPABASE-SETUP.md`.

## Feature review
See `docs/FEATURE-REVIEW.md` for how each feature works, how well it performs, its limits and the improvements made.

## Honest limits
- The **Guardian Network is a demo** with sample guardians. A real launch needs ID verification (DigiLocker), moderation and push alerts.
- Health text is general information, **not medical advice**, and needs review by a doctor before launch.
- A phone app can't send SMS silently. HerSafety opens the SMS app pre-filled, and she presses Send. For the same reason "sent" on the SOS screen means the message left through her SMS app, not that it reached the other phone.
- Power button ×2, the Quick Settings tile and the notification SOS button are Android only and need the installed app.

## License
MIT
## v2 plan
Full upgrade plan: `docs/UPGRADE-PLAN-v2.md` · Cursor rules: `.cursor/rules/hersafety.mdc` · sprint prompts: `prompts/CURSOR-SPRINTS.md` · design notes: `docs/DESIGN-V3-NOTES.md`.

