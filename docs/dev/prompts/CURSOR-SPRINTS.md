# Cursor sprint prompts — HerSafety v2

Open the project in Cursor (Agent mode, Claude). Paste **one sprint at a time**. Each prompt is self-contained; Cursor will read `docs/dev/UPGRADE-PLAN-v2.md` and `.cursor/rules/hersafety.mdc` automatically. After each sprint: run `windows/1-SETUP.bat` (tests + tsc), look at the app with `windows/2-RUN-ON-PHONE.bat` or an EAS dev build, then `windows/10-PUSH-TO-GITHUB.bat`.

---

## S0 — Foundations: dev-client, tokens, illustrations, v3 navigation

```
Read docs/dev/UPGRADE-PLAN-v2.md sections 3 and 5, and .kiro/steering/design.md.

Goal: make the v3 design the real app shell, without breaking any existing feature.

1. Switch the app to an Expo dev-client build (expo-dev-client is already a dependency). Keep every native-only feature guarded so `npx expo start --go` still runs for quick checks.
2. Extend src/theme.ts with semantic tokens (danger, safe, info, muted, surface, surfaceAlt), spacing scale (4,8,12,16,24,32), radii (16,20,28), type scale (display30, display24, title20, body16, caption13). Replace hard-coded colours across src/ with tokens.
3. Create src/components/illustrations/ with one SVG component per scene listed in the plan (NightWalk, CircleOfWomen, CycleCare, HeatPad, Breath, WaterGlass, Stretch, HygieneTimer, GuardianWave, MeetingPoint, ExpectingMother, RecoveryRest, DoctorVisit, PrivacyShield, TestDrill). Consistent style: soft rounded shapes, warm Indian skin tones, simple clothing, no text inside SVGs, a `tone` prop that recolours the accent, `size` prop. Export an index. Keep each under 6 KB.
4. Rebuild navigation as 5 tabs: Home, Care, SOS (centre, raised coral button that opens the SOS hold screen), Guardians, Safety. Move existing screens under them; keep all routes working (SafeWalk, Nearby, Ask, Diary, Settings, Calculator lock).
5. Rebuild Home to match the v3 canvas: greeting with name, cycle ring (day X of Y, phase label, "Period in N–M days"), "+ Log today", "Today's care" chips (Cramps, Mood, Water n/8, Move), "Stay safe" grid (SafeWalk, Fake call, Share live, Nearby), Guardians card ("N guardians within 1 km" — read from a stub until S2).
6. Add strings in all 6 languages; keep the i18n completeness test green.
7. Run `npx tsc --noEmit && npm test`; export web and take screenshots of the 5 tabs into docs/screens/v2/.
Do not touch supabase/ in this sprint. Summarise what changed in docs/FEATURE-REVIEW.md under "v2 — S0".
```

## S1 — SOS v2: reliable, multi-channel, triggerable from the lock screen

```
Read docs/dev/UPGRADE-PLAN-v2.md pillar A and section 5. Current SOS code: src/app/(tabs)/sos.tsx, src/app/sos-active.tsx, src/lib/sos.ts, src/lib/alarm.ts, src/lib/live.ts, src/lib/useLiveShare.ts.

Build:
1. src/lib/sosMachine.ts — a pure state machine: idle → arming(3 s, cancellable) → sending → active → resolved | falseAlarm | duress. Inputs: trigger(source), cancel, pinOk, duressPin, markSafe, timeout. Unit-test every transition with vitest.
2. Delivery pipeline src/lib/delivery.ts: for each circle member produce a plan: [push if they have the app] → [server SMS via edge function `notify` if a phone number and online] → [expo-sms composer if offline] ; plus live link. Track per-recipient status: queued, sent, delivered, seen, responded, failed. Persist the queue in AsyncStorage and retry on reconnect. Tests with fake transports.
3. Supabase: migration `alerts` (id, token, kind sos|safewalk, state, source, started_at, resolved_at, outcome real|test|false|duress) and `alert_recipients` (alert_id, member_id, channel, sent_at, delivered_at, seen_at, responded_at, response). RLS: owner by secret token; family reads via get_live_share(token). Update docs/live/index.html to call `ack_alert(token)` on open so "seen" appears in the app. Edge function `notify`: fan out Expo push + provider SMS (MSG91 — read key from secrets, template id from env; stub provider when secret missing, log clearly).
4. Triggers outside the app (Android), all calling one `startSos(source: SosSource)` (see src/lib/powerTrigger.ts for the SosSource type):
   a. **Power button ×2** — write an Expo config plugin + Kotlin foreground service `SosGestureService` that registers a BroadcastReceiver for ACTION_SCREEN_OFF / ACTION_SCREEN_ON and forwards timestamps to JS (or runs the same algorithm in Kotlin — port src/lib/powerTrigger.ts exactly, keep the TS version as the spec/tests). On trigger: vibrate pattern, post a high-priority notification "SOS starting in 3 s — tap to cancel", then startSos('power'). Opt-in toggle in Settings with the plain-language battery note. Must survive the app being swiped away (START_STICKY) and show the persistent notification Android requires.
   b. **Phone Emergency SOS setup guide**: a screen that explains press-power-5× and deep-links to the OS Emergency SOS settings (Settings.ACTION_SETTINGS fallback), with a checklist (112 call on, location sharing on, emergency contacts set).
   c. Quick Settings tile (`react-native-quick-settings-tile` or a TileService in the same plugin) → startSos('tile').
   d. Pinned notification "Start SOS" action during SafeWalk → startSos('notification'); 2×2 widget (react-native-android-widget) → startSos('widget').
   e. Shake: keep, move under Settings → Advanced, default off.
   All guarded with TurboModuleRegistry checks so Expo Go still runs.
5. Modes: Silent SOS (no sound/haptics, shows the calculator screen, alert still goes), Duress PIN (settings; "stopping" the SOS with it keeps tracking and sends a silent NOT-safe push), Test/Rehearse SOS (one chosen contact, message clearly says TEST, outcome=test).
6. Battery-saver fixer: detect Xiaomi/Vivo/Oppo/Realme/Samsung and show a one-tap sheet that opens the right settings page (autostart / battery optimisation ignore).
7. SOS active screen per v3 canvas: timer, "Help is on the way", recipient rows with status chips (SMS & WhatsApp sent / seen just now), guardian row placeholder, "Recording audio — stays on your phone" toggle (expo-av, local only), Call 112, "I'm safe — stop SOS (PIN)".
8. Strings in 6 languages; FEATURE-REVIEW "v2 — S1"; add `windows/11-TEST-SOS-DELIVERY.bat` that runs scripts/test-sos-delivery.mjs against Supabase with the anon key: creates an alert, 2 recipients, marks delivered/seen, asserts timings.
```

## S2 — Circle v2 + Guardian network

```
Read docs/dev/UPGRADE-PLAN-v2.md pillar C and the v3 screens: Guardians, BecomeGuardian, GuardianAlert, GuardianRespond (described in docs/dev/DESIGN-V3-NOTES.md).

Build:
1. Circle v2: invite link (deep link + live page fallback), roles (family/friend/neighbour), per-member permissions (SOS, SafeWalk, period reminders opt-in), quiet hours; acknowledgement + one-tap replies ("Calling you", "On my way", "Called 112") flowing back to the SOS screen.
2. Guardians: Supabase tables guardians (user_token, verified, trained, pledge_at, hours jsonb, geohash6, available bool, badges), guardian_alerts (alert_id, guardian_id, position, notified_at, accepted_at, declined_at, arrived_at, left_at). Edge function `guardian_dispatch`: on SOS, pick the 3 nearest available verified guardians within 1 km (geohash neighbours), send full-screen push with rough area only (300 m circle), cascade to the next after 45 s without acceptance, stop after 9 or when one accepts. RLS so guardians never read names/phones; her exact meeting point is revealed only to the accepted guardian.
3. Onboarding (BecomeGuardian): women 18+, phone OTP, selfie liveness (expo-camera; store nothing but a verified flag), 8-minute training (5 cards + 3 questions), pledge, hours picker. Badges Verified → Trained → Trusted (after 3 completed helps).
4. Screens: Guardians tab (count nearby, "I'm available" toggle, how it works, become a guardian), GuardianAlert (incoming: distance, "her circle and 112 already alerted", accept/decline, 45 s countdown), GuardianRespond (map with meeting point = nearest public POI from nearby.ts, Call her via in-app masked chat/call placeholder, safety rules, "Help has arrived", "Leave safely").
5. Reports: anonymous unsafe-spot pins (reason: lighting/harassment/isolated) stored as geohash7 + reason only; safe-route scoring in src/lib/route.ts subtracts for recent reports.
6. Honest copy everywhere ("Guardians are neighbours, not police"). Strings in 6 languages. Two-phone test script in docs/FEATURE-REVIEW.md "v2 — S2".
```

## S3 — Care v2: Today's care, reminders, Pain Intelligence, doctor pack

```
Read docs/dev/UPGRADE-PLAN-v2.md pillar B items 7–9 and section 4 (notifications). Existing: src/lib/logs.ts, src/components/CycleCalendar.tsx, src/app/(tabs)/care.tsx, src/lib/reminders.ts.

Build:
1. Today's care by phase (v3 Period care screen): phase strip (Period/Follicular/Ovulation/Luteal), cards Cramp relief, Mood, Water (n/8 tap to add), Move (15-min routine by phase), Hygiene check (pad/cup timer every 4–6 h, user-set), Learn by life stage. Each card = 1-tap log + one 1-minute helpful action with an illustration.
2. Pain Intelligence: src/lib/pain.ts (on-device, encrypted SQLite) with entries {at, intensity 0–10, locations[], type, duringPeriod bool, impact, triedRelief[], helped}. Body-map picker component. Trends after ≥3 cycles: rising intensity, pain outside period days, impact days per cycle. src/clinical/painRules.ts: explicit, tested rules → "common", "talk to a doctor", "urgent now" with the reason and the nearest helpline/hospital button. Never name a diagnosis; may list "conditions doctors check for".
3. Doctor visit pack: expo-print PDF with cycle summary, pain trend chart, symptom list, medicines, her questions; share sheet; nothing uploaded.
4. Reminders: category toggles, quiet hours, discreet wording switch, shared-phone mode (no lock-screen content). Implement with expo-notifications; tests for scheduling logic.
5. Ask-AI gets a non-identifying pain summary in the prompt when she opts in ("pain 7/10, 3 cycles rising") — never raw entries.
6. Strings, FEATURE-REVIEW "v2 — S3", seed script for 3 cycles of demo data.
```

## S4 — Expecting mode (mother-first) + after-birth

```
Read docs/dev/UPGRADE-PLAN-v2.md pillar B items 10–12. Life stages today: teen, adult, menopause (src/lib/storage.ts profile).

Build:
1. New life stage "expecting" (and "postpartum"), chosen in onboarding/settings with due date or weeks. Home ring becomes Week N; Care tab becomes Mother-first timeline: this week's common changes in HER body, a daily 30-second check-in (nausea, pain, sleep, swelling, mood, movement after week 24), trend view.
2. src/clinical/pregnancyRules.ts: danger signs (bleeding, severe abdominal pain, severe headache + blurred vision, fever, reduced movement, waters breaking early, convulsions) → explicit "Call now / go to hospital" with 112 + nearest hospital from nearby.ts; "tell your doctor at next visit" tier; tests.
3. Care checklist: she adds items from her doctor's instructions (tests, supplements, next ANC visit, scans) with dates; "What am I missing?" view shows overdue/unconfirmed items; reminders. Optional photo of the prescription stays on-device (no OCR upload).
4. Support circle tasks: assign a task to a circle member (transport to appointment, pick up reports) WITHOUT sharing any health data — the member only sees the task.
5. Entitlements explainer: JSSK, PMSMA, JANANI — short, verified text with "check what applies at your facility"; links; 6 languages.
6. After-birth: 6-week recovery check-ins, postpartum danger signs (heavy bleeding, fever, chest pain, thoughts of self-harm → helplines first), feeding and wound notes.
7. Ask-AI prompts for the new stages; strings; FEATURE-REVIEW "v2 — S4". Mark clearly in the UI: "Information, not medical advice. Your doctor's plan comes first."
```

## S5 — Trust, privacy, metrics, release

```
Read docs/dev/UPGRADE-PLAN-v2.md pillar D and docs/RELEASE-CHECKLIST.md.

Build:
1. Privacy centre: what leaves the phone and when (plain table), export my data (JSON), delete everything, per-feature consent toggles; DPDP-style notice at onboarding (6 languages).
2. Shared-phone mode: alternative app name/icon ("Daily Notes"), no notification previews, calculator lock on by default.
3. Metrics (opt-in, anonymised, 24-h buckets, no location): alerts started, delivered < 5 s, seen < 2 min, tests vs real, guardian response times. Edge function `metrics` + an in-app "How HerSafety is doing" card.
4. Accessibility audit: labels, contrast, font scaling 130%, TalkBack walkthrough of SOS and SafeWalk.
5. Release: bump version, update eas.json, store listing text + screenshots in docs/store/, data-safety answers in RELEASE-CHECKLIST, closed-test instructions.
6. Run all test bats; FEATURE-REVIEW "v2 — S5".
```
