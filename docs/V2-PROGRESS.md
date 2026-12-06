# v2 progress (6 Dec 2026)

## Done in this step
- **Design system v2** — `src/theme.ts` now has a type scale (T), 4-pt spacing (S), soft shadow, and tinted pairs (TINT). `src/components/ui.tsx` adds IconTile, Row, Chip, Avatar, Progress, TopBar, Tag, SectionTitle, TintCard. Every new screen uses only these.
- **Tab bar** — raised coral SOS button in the centre, pill highlight on the active tab.
- **Home v3** — greeting by name and time of day, cycle ring card, *Today's care* (cramps · mood · water tap-to-add · move), tip, *Stay safe* tiles, *Your circle* with avatars and a Guardians teaser, one-time nudge to set up the power-button SOS.
- **SOS tab** — pulsing hold button, "Ways to start SOS" list with live on/off state, Practice SOS (sends a clearly marked TEST message), source label in the countdown ("Started by power button").
- **Power-button ×2 (the real thing)** — `modules/sos-gesture` is an Android foreground service that watches the screen going off/on (Android does not expose the power key to apps). Off→on→off→on within 1.6 s, 120 ms bounce filter, 15 s cool-down — the same rules as the tested `powerTrigger.ts`. On trigger it vibrates, broadcasts to the app if it is open, and posts a full-screen notification that opens `hersafety://sos?auto=1&src=power` (3-second cancel). Restarts after reboot if enabled. Config plugin lets the app show over the lock screen. **Needs the installed APK/AAB — not Expo Go.**
- **SOS triggers screen** — toggle for power ×2 (with battery-optimisation and full-screen-alert shortcuts), guide to the phone's built-in Emergency SOS (press power 5×, works even if HerSafety is killed), Silent SOS, Practice, and Shake under *Advanced* (off by default).
- **Expecting mode** — `src/lib/pregnancy.ts` (weeks from due date, trimester, WHO danger signs, trimester safety tips, after-birth tips; 9 tests). `expecting` screen: due/birth date, danger signs → one-tap SOS, save your delivery hospital → `/safewalk?preset=hospital` plans the safest route, Tele-MANAS 14416 for new mothers. Home shows an Expecting card; Nearby gets a **Maternity** filter and selects it automatically; SOS messages carry "pregnant (N weeks)".
- **Guardians tab** — cleaner Circle list (call / remove), add form, Guardian Network card per design v3 (count, typical response, "I'm available" toggle, 3-step how-it-works), demo clearly tagged.
- 103 unit tests, tsc clean.

## How to test the power button
1. Run `8-BUILD-APK.bat` (EAS preview build) and install the APK.
2. Open HerSafety → SOS tab → *Ways to start SOS* → turn on **Power button ×2**. Allow notifications. On Xiaomi/Vivo/Oppo/Realme also allow Autostart and tap *Open phone settings* to exclude HerSafety from battery optimisation.
3. Lock the phone. Press the power button twice quickly (off–on–off–on within ~1.5 s). The phone vibrates and the SOS countdown appears; tap *Cancel — I'm OK* within 3 s to test safely, or use *Practice SOS* first.

## Next
S1b delivery pipeline (push + server SMS + recipient status), S2 Circle invites/acks + guardian dispatch, S3 Care v2, S5 privacy centre + release.

# Step 3 (6 Dec, evening) — care content, guardian flow, Adaption "today" context, responsiveness

- **Relief routines** (`src/data/relief.ts`, 16 routines, 7 tests): cramp stretch flow, heat + belly breathing, cramp walk, low-back release, box breathing, 5-4-3-2-1 grounding, daylight mood walk, three-line journal, wind-down for sleep, legs-up-the-wall (bloating), neck & jaw release (headache), 8-minute energiser, and one movement routine per cycle phase. Each has *why it helps*, timed steps and a caution line. New `relief` screen with a per-step timer. Care tab shows **Relief for today**, picked from what she logged (cramps level, mood, new symptom chips: bloating / headache / tired / backache / poor sleep / acne / cravings) and the cycle phase.
- **Adaption, personalised**: "Ask HerSafety about today" sends an anonymous context line (cycle day/phase, today's log, pregnancy week — never name/phone/location) with the question; the `ask` Edge Function v3 passes it to the stack + file_search over the 500-row dataset. Toggle on the Ask screen; one-tap card on Care. Backend test script covers it.
- **Guardian network**: guardian-side flow per design v3 — *Guardian alert* (approx-area map, 45-s window, safety tips) → *On my way → Arrived → She is safe*, Call 112 and Report at every step. Reachable from the Guardians tab when "I'm available" is on (demo badge).
- **7 new illustrations**: StretchPose, BreatheCalm, WalkSun, HeatComfort, StrengthPose, GuardianMap, HelpingHands (plus PowerPress, ExpectingMom, GuardianBadge from step 2).
- **Responsiveness**: `useBreakpoint()` (small < 360 px, large ≥ 600 px, clamped `scale()`); Home ring/illustrations, SOS button and Care scale with screen width; all text primitives cap font scaling so large system fonts don't break layouts; padding tightens on small phones.
- 110 unit tests, tsc clean. Cursor CLI installed on the PC (`13-INSTALL-CURSOR-CLI.bat`); run `14-CURSOR-LOGIN.bat` once to sign in.

# Step 4 (6 Dec, night) — S1b + S2-lite + submission polish

- **SOS delivery state machine** — `src/lib/sosState.ts`, a pure reducer for one SOS: idle → locating → alerting → delivered | partial | failed → ended, with each recipient queued / opened / sent / failed. "Sent" is set when she comes back from the SMS composer or taps *I sent it*; the app cannot read delivery reports. 12 tests, including: once ended, always ended.
- **SOS Active screen** — recipient list with live status chips, *Resend to …* per contact, and a checklist card (circle messaged · 112 called · live link shared), all driven by the reducer. Practice runs keep the TEST banner and never dial 112.
- **Silent SOS** — no haptics, no countdown, no alarm button; the native power-button trigger skips its vibration and uses a soundless alert channel. Trigger settings now apply without restarting the app.
- **Quick Settings tile + notification action** (native, `modules/sos-gesture`) — `SosTileService` opens `hersafety://sos?auto=1&src=tile`; the always-on notification has an *SOS* button (`src=notification`). The triggers screen explains how to add the tile. No new permission.
- **Circle invites** — *Tell them* (share sheet, 6 languages, privacy link) and a *What they receive* example on the Circle tab.
- **Onboarding** — new step *How you'll start SOS* after the circle step (6 steps now).
- **Docs** — `docs/DEMO-SCRIPT.md` (3-minute script mapped to the judging criteria); README features and run sections.
- **Fix** — `dueDateFromLmp` returned the day before in India (UTC+5:30); the test only passed on a UTC machine.
- 130 unit tests, tsc clean, `expo config --type prebuild` OK. New screens checked at 360 × 640 in all 6 languages on the web build (no overflow, no errors).

## Not verified on a phone yet
The tile, the notification *SOS* button and native Silent SOS were type-checked against the Android 35 SDK but not run on a device — build the APK (`8-BUILD-APK.bat`) and try: add the tile, tap it locked and unlocked, tap *SOS* on the notification, and repeat with Silent SOS on.

## Next
S1b remainder: push → server SMS pipeline, widget, duress PIN, audio note. S2: roles, acknowledgements from contacts, guardian dispatch.
