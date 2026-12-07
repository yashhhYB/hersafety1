# HerSafety — 3-minute demo video script

For SLAY HACKS 2026 (Devpost). Total run time 3:00. Each row says what is on screen and what to say; the last column names the judging criterion it earns, using the criteria table in `docs/SUBMISSION.md`.

Speak at a normal pace (about 150 words a minute). The lines below are timed to fit; do not add to them.

## Before you record

| Check | Why |
|---|---|
| Use the **installed APK** (`windows/8-BUILD-APK.bat`), not Expo Go | Power button ×2 and the Quick Settings tile only exist in the installed app |
| Add one real contact to the Safety Circle — a second phone you hold | The TEST message has to arrive somewhere you can film |
| Turn on **Power button ×2** (SOS tab → Ways to start SOS) and allow notifications | Needed for the 0:45 shot |
| Record the SOS part with **Practice SOS** only | Every message says TEST and 112 is not dialled. Never film a real SOS |
| Record SafeWalk **after 7 PM** (or set the phone clock to 9 PM) | Night routing switches on from 7 PM to 6 AM |
| Log today on the Care tab first: cramps 2, mood "anxious", symptom "bloating" | So "Relief for today" and "Ask about today" have something to work from |
| Set life stage to **Pregnant** (Settings), then add a due date about 8 weeks away on the Expecting screen | For the Expecting shot at 2:30 |
| Internet on; language set to **हिन्दी** for the Ask shot, English elsewhere | Shows the 6 languages without a separate segment |
| Screen recorder at 1080 × 1920, notifications silenced, battery above 50% | Clean footage |

## Script

| Time | Segment | Show on screen | Say | Criterion |
|---|---|---|---|---|
| 0:00–0:12 | Problem | Black screen, white text: "4,48,211 crimes against women in 2023 (NCRB)" then "77% never sought help (NFHS-5)" | "India recorded over four lakh crimes against women in 2023. Seventy-seven percent of women who faced violence never asked anyone for help." | Presentation & impact |
| 0:12–0:30 | Problem | Two app icons side by side (a period tracker, a safety app), then the HerSafety Home screen with the cycle ring | "Women keep a period app they don't trust and a safety app they never open. HerSafety is one private app she opens every day for her cycle — so help is already one tap away when she needs it." | Innovation & creativity |
| 0:30–0:45 | SOS | SOS tab → *Practice SOS*. TEST banner, 3-2-1 countdown, SMS app opens pre-filled, press Send | "First, practice mode. A three-second countdown she can cancel, then her SMS app opens with a message clearly marked TEST. Nobody panics, and 112 is not dialled." | Design & UX |
| 0:45–1:00 | SOS | Lock the phone. Press power twice, fast. Phone vibrates, countdown appears over the lock screen | "In a real emergency she may not be able to unlock her phone. Press the power button twice — it works on a locked screen, through a small native Android service." | Innovation & creativity · Technical execution |
| 1:00–1:15 | SOS | SOS Active: recipient list with *Sent* chips, tap *Resend to Aai*, checklist ticks; second phone shows the live map link | "She sees who was messaged, can resend to anyone, and a checklist: circle messaged, 112 called, live link shared. Her family follows her on a live map with no app to install." | Technical execution |
| 1:15–1:30 | SafeWalk | SafeWalk at night: type a destination, two routes appear, one tagged *Safest at night* | "SafeWalk compares real walking routes on free OpenStreetMap data. At night it picks the busy, lit main road, even when it is a few minutes longer." | Innovation & creativity |
| 1:30–1:45 | SafeWalk | Start the walk → the "Are you OK?" prompt → cut to the alert going out (the real wait is 60 seconds; record it once and trim) | "It checks on her along the way. If she doesn't answer, the SOS goes out by itself." | Design & UX |
| 1:45–2:00 | Period care | Home cycle ring → Care tab: calendar, today's log (cramps, mood, bloating) | "Every other day, it is her period app. She logs flow, cramps, mood and symptoms. All of it stays on her phone." | Design & UX |
| 2:00–2:13 | Relief | *Relief for today* → open the cramp stretch routine, step timer running | "From today's log it picks relief routines: stretches, breathing, heat — each with timed steps and why it helps." | Design & UX |
| 2:13–2:30 | Ask (Adaption) | *Ask HerSafety about today* in Hindi; answer appears with "grounded" and source count | "Ask HerSafety about today sends only her cycle day and today's log — never her name or location — to an Adaption model grounded in our 500-row Indian health dataset. It answers in her language and never diagnoses." | AI integration & responsible use |
| 2:30–2:40 | Expecting | Home → Expecting card: week, danger signs, *Safest route to my hospital* | "Expecting mode adds week-by-week safety, danger signs with one-tap SOS, and tells responders she is pregnant." | Innovation & creativity |
| 2:40–2:50 | Guardians | Circle tab: *Tell them* invite, *What they receive* example, Guardian Network card with the DEMO tag | "She can tell her circle what to expect. The Guardian Network — verified women nearby — is a labelled demo today." | Presentation & impact |
| 2:50–3:00 | Privacy & tech | Privacy promise screen, then a terminal: 130 tests passing | "Health data never leaves her phone. Built with Expo, Supabase and Adaption, with 130 tests. HerSafety: safety, one tap away." | Technical execution · AI integration & responsible use |

## How the segments map to the criteria

| Criterion (points) | Segments that earn it | What the judge should notice |
|---|---|---|
| Innovation & creativity (30) | 0:12, 0:45, 1:15, 2:30 | Power button ×2 on a locked phone; night-aware safe routing; period care and safety in one app; pregnancy carried into the SOS message |
| Technical execution (30) | 0:45, 1:00, 2:50 | Native Kotlin service and Quick Settings tile; SOS delivery state machine with per-recipient status; live map on Supabase; 130 unit and property tests |
| Design & UX (20) | 0:30, 1:30, 1:45, 2:00 | One calm sentence and one big action on every alarm screen; practice mode; relief routines with timers; works on small phones |
| Presentation & impact (20) | 0:00, 2:40 | Real numbers with sources; an installable APK; honest labels (TEST, DEMO, "sent" not "delivered") |
| AI integration & responsible use | 2:13, 2:50 | Adaption stack grounded with `file_search`; anonymous context only; nothing stored; answers in 6 languages; never diagnoses |

## Lines to keep honest

- Say "**sent** from her SMS app", never "delivered". The app cannot see delivery reports.
- Say the Guardian Network is a **demo**. The tag is on screen; say it anyway.
- Do not claim HerSafety calls the police. It opens the dialer for 112; she makes the call.
- Power button ×2 and the tile are **Android, installed app only**. Do not show them in Expo Go.

## If something fails while recording

| Problem | Do this |
|---|---|
| Power button ×2 does nothing | Open *Ways to start SOS*, check the toggle is on, tap *Open phone settings* and turn off battery optimisation for HerSafety. Wait 15 seconds between tries (cool-down) |
| Countdown does not show over the lock screen | Tap *Allow full-screen alerts* on the same screen (Android 14 and later) |
| SafeWalk shows only one route | Pick a destination 1–2 km away across a main road; short hops have no alternative |
| Ask HerSafety is slow | The offline answer shows at once; keep filming until the grounded answer replaces it (up to 25 seconds), then cut |
