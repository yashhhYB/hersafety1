# HerSafety v2 — "The app that follows through"

*Upgrade plan for the Cursor build. 6 December 2026. Companion files: `.cursor/rules/hersafety.mdc` (rules Cursor applies to every edit), `docs/dev/prompts/CURSOR-SPRINTS.md` (one prompt per sprint), `.kiro/specs/11-v2-roadmap/`.*

---

## 0. Why v2, in one paragraph

v1 proved the pieces work: offline SOS, SafeWalk with time-aware safe routes, nearby help, period care in 6 languages, a grounded AI guide, a live page for family. What v1 does **not** yet do is what every study of safety apps says matters: fire the alert when the phone is locked, tell her whether anyone actually received it, and give the people around her a safe way to respond. On the care side it tracks cramps as a checkbox, like 100+ other apps, instead of helping her understand and manage pain. v2 closes those gaps and makes the design (your v3 canvas) the real app.

**Positioning:** *HerSafety — your circle, your body, your way home.* One private app that (1) gets help to her reliably, (2) understands what her body is doing and helps her act on it, (3) turns the women and family around her into a response network — without ever selling or leaking her data.

---

## 1. What the evidence says (and what we do about it)

| Finding (2024–2026) | What it means for HerSafety v2 |
|---|---|
| Of 11.6 lakh SOS calls to AP's Shakthi app, ~3% needed an immediate response; Himmat had more uninstalls than installs; Hawk Eye, Guardians and Disha were abandoned/rebranded, stranding users. | **False-alert design and continuity are features.** 3-second cancel window, "Test SOS" rehearsal mode, duress PIN, one tap to say "I'm safe", per-alert outcome logged. Never rebrand; migrate data on every update. |
| Ola/Uber SOS buttons failed or routed to call centres; Android Emergency SOS flooded police with accidental calls until a confirm step was added. | **Multi-channel and honest.** SOS goes to the circle AND opens 112; every channel shows *sent / delivered / seen*. No channel pretends to be the police. |
| Most apps assume she can open the app during an emergency. | **Triggers outside the app:** Android Quick Settings tile (works from lock screen), pinned notification with "Start SOS", home-screen widget, shake while the app is in the background, Wear OS later. |
| Apps frame danger as strangers in public; most violence is at home or from known people. | **Discreet mode is first-class:** neutral app name/icon option, calculator lock, silent SOS (no sound, screen looks normal), check-in schedules for "I'm meeting someone", incident diary with evidence export. |
| 89% of women surveyed in Bhopal didn't know digital safety tools; 88% nationally had never used one. | **Everyday value first** (period care, water, mood, hygiene, SafeWalk) so the app is already open and familiar when the bad day comes. |
| Life360 sold location data; Noonlight shared with ad-tech; 71% of period apps share data with third parties. DPDP core duties bite May 2027. | **Privacy as a product feature:** location leaves the phone only during an active alert/walk; no analytics SDKs; export + delete in one tap; consent screens that read like a human wrote them. |
| Only 12 of 119 period apps help *manage* pain; none use validated symptom scales; Indian women wait ~6 years for an endometriosis diagnosis because pain is normalised. | **Pain Intelligence**: a real pain diary (body map, 0–10, type, impact, what helped), 6-cycle trend report, red-flag guide with explicit clinical rules, doctor-ready PDF. |
| Pregnancy apps track the baby, not the mother; 20 of 31 lack content on the mother's body; JANANI (May 2026) now holds official MCH records. | **Mother-first pregnancy mode** that complements JANANI: symptom timeline, danger-sign guide, care checklist from her doctor's instructions ("what am I missing?"), postpartum recovery. |
| Community-responder apps (PulsePoint model) work when responders are verified, alerted only nearby, and can decline; ~79% of volunteer alerts are ignored unless the right people are pinged. | **Guardian network** modelled on verified-responder systems: women 18+, verified, trained, pinged 3-at-a-time within 1 km, 45-second cascade, rough area until accepted, public meeting point, masked contact, every response logged. |

Google Play constraints we design around (checked Dec 2026): `SEND_SMS` is only allowed for default SMS apps, so the app **cannot send SMS silently** — delivery must go through push + server SMS + the SMS composer; background location needs a declared core feature (SafeWalk/SOS); the new Contacts policy (Oct 2026) means we keep typing contacts in or use the system picker, never bulk-read the address book.

---

## 2. Product pillars and the "hatke" features

### Pillar A — Safety that works when it matters
1. **SOS v2 engine** (state machine: `idle → arming(3s) → sending → active → resolved/false-alarm`). Channels fan out in parallel: push to circle members who have the app, server SMS (provider, DLT-registered) to those who don't, SMS composer fallback when offline, 112 dial button, live page link. Each recipient row shows **sent → delivered → seen → responding**.
2. **Triggers outside the app** — in order of reliability, all through one `startSos(source)` use-case with the 3-second cancel:
   - **Power button ×2 (opt-in, the headline trigger).** Android never tells an app about power presses on a locked phone, so we detect what we *can* see: the screen going OFF→ON→OFF→ON within 1.6 s, from a small foreground service ("HerSafety is watching for your SOS gesture"). Pure logic with bounce filtering and a 15 s cool-down lives in `src/lib/powerTrigger.ts` (tested); the native side only forwards screen events. Works on most phones with battery saver off — the battery-fixer sheet handles the rest.
   - **Phone's own Emergency SOS (press power 5×)** — a guided one-time setup inside the app (calls 112, shares location with her phone's emergency contacts). Always works; we never pretend to replace it.
   - **Quick Settings tile** (works from the lock screen), **pinned notification action**, **2×2 widget**.
   - **Shake** stays, but demoted to an advanced option (false-positive prone on buses and runs).
3. **Silent SOS:** no sound, no vibration, screen shows a fake "calculator"/"weather" so an attacker sees nothing. Audio evidence recorded to the phone only (never uploaded unless she chooses).
4. **Duress PIN:** a second PIN that *appears* to stop the SOS but keeps tracking and sends a silent "NOT safe" to the circle.
5. **Test mode:** "Rehearse SOS" sends a clearly labelled test to one chosen contact and shows the whole flow; counts as a test in metrics.
6. **Reliability guardrails:** battery-saver detection with a one-tap fix sheet (OEM allow-lists for Xiaomi/Vivo/Oppo/Realme/Samsung), offline queue (alerts retry until acked), delivery timers, "last known location" fallback, works in Hindi/Marathi first.

### Pillar B — Care that understands (periods → pregnancy → after)
7. **Today's care by phase** (your v3 Period care screen): cramps, mood, water, move, hygiene timer (pad/cup change reminders), sleep — each a 1-tap log + a 1-minute helpful thing (heat, stretch, breath, snack).
8. **Pain Intelligence ("Understand my pain")**: body-map location, 0–10 intensity, type (cramping/sharp/dull/burning/pressure), timing vs period, impact (missed work/college/sleep), what she tried and whether it helped. After 3+ cycles: trend card ("pain is rising", "pain outside your period on 4 days") and the **Don't-ignore-my-pain guide**: explicit rules (NHS/WHO-based) for "see a doctor" and "urgent", never a diagnosis.
9. **Doctor visit pack:** one PDF/share-sheet: cycle + pain history, symptoms, medicines, questions she wants to ask. Generated on-device.
10. **Pregnancy safety (cuts across both pillars):** when life stage is pregnant/postpartum, every SOS/SafeWalk alert carries "I am pregnant (N weeks) — tell any ambulance or hospital" (already live in v1.1); Nearby gets a **Maternity hospitals / 24h labour rooms** filter first; SafeWalk safety score adds a "rest spots" layer (benches, pharmacies, toilets) and warns on routes with stairs/steep ramps where OSM knows them; the danger-sign guide has a one-tap "Call 112 + share location" for bleeding/severe pain/reduced movement; a "Going to the hospital" SafeWalk preset shares live location with the circle and the hospital's number.
11. **Mother-first pregnancy mode** (new life stage "Expecting"): week + how *she* feels (nausea, back pain, sleep, swelling, mood), **danger-sign guide** (bleeding, severe pain, severe headache + blurred vision, fever, reduced movement → explicit "call now" rules), **care checklist** she builds from her doctor's instructions (tests, supplements, next ANC visit) with a "What am I missing?" view, support-circle tasks (partner arranges transport, sister files reports) **without sharing her health data**, government entitlements explainer (JSSK, PMSMA — verified text with "check locally").
12. **After-birth recovery** (phase 2): daily mother check-in, wound/feeding/mood, 6-week follow-up reminders, postpartum danger signs.
13. **Ask the guide v2:** same Adaption stack, now with `lifeStage=expecting/postpartum`, pain-diary-aware context (non-identifying summaries only), voice input in Hindi/Marathi, every answer ends with the right helpline.

### Pillar C — A circle that responds
13. **Circle v2:** invite by link (opens the app or the live page), roles (family / friend / neighbour), what each person gets (SOS only, SafeWalk too, period reminders for a partner — opt-in), **acknowledgement** ("Mummy has seen your alert"), one-tap reply ("Calling you", "On my way", "Called 112"), quiet-hours per person.
14. **Guardian network** (your v3 screens): women 18+, verify (phone OTP + selfie liveness now; DigiLocker ID later), 8-minute training, pledge, availability hours, badges Verified → Trained → Trusted. Alert flow: her circle + 112 first → 3 nearest available guardians within 1 km see **rough area only** → first to accept sees the exact public meeting point → masked call/chat → "Help has arrived" / "Leave safely". 45-second cascade to the next guardian; every step logged; report + permanent removal for misuse. Honest copy everywhere: "Guardians are neighbours, not police."
15. **Safe spots & reports:** anonymous "unsafe spot" pins (lighting, harassment) feed the safe-route score; aggregated, never identifying.

### Pillar D — Trust, privacy, evidence
16. DPDP-ready consent + privacy centre (what leaves the phone, when, delete everything).
17. Shared-phone mode (neutral icon/name, no previews, calculator lock already exists).
18. Evidence we publish (opt-in, anonymised): alert delivery time, % seen within 2 min, % tests vs real, guardian response time. Shown in-app as "How HerSafety is doing this month".

---

## 3. Design system (make v3 the real app)

- **Tabs:** Home · Care · **SOS** (centre, raised) · Guardians · Safety — exactly your canvas.
- **Tokens:** keep coral/berry/mint/lilac/butter palette; add semantic tokens (`danger`, `safe`, `info`, `muted`), 4/8/12/16/24 spacing, radius 16/20/28, type scale (Display 30/24, Title 20, Body 16, Caption 13, all ≥ 4.5:1).
- **Illustrations:** one consistent library in `src/components/illustrations/` — soft shapes, Indian skin tones and clothing, no faces that imply a specific person, each scene 1 idea: *NightWalk, CircleOfWomen, CycleCare, HeatPad, Breath, WaterGlass, Stretch, HygieneTimer, GuardianWave, MeetingPoint, ExpectingMother, RecoveryRest, DoctorVisit, PrivacyShield, TestDrill*. SVG components with `tone` prop so they match the phase colour.
- **Home:** greeting, cycle ring (day X of Y + phase + next period), "Today's care" chips, "Stay safe" grid (SafeWalk, Fake call, Share live, Nearby), Guardians card (N within 1 km).
- **Motion:** 150–250 ms ease-out only; SOS hold ring fills over 3 s with haptics at 1/2/3.
- **Copy rules:** 8th-grade reading level, verbs first ("Hold for help"), no jargon, every alarming screen has one calm sentence and one big button.
- **Accessibility:** 44 px targets, screen-reader labels, Hindi/Marathi strings reviewed by a native speaker, RTL-safe layouts, high-contrast mode.

---

## 4. Notifications (the quiet engine)

| Notification | Default | Discreet wording option |
|---|---|---|
| Period in 2 days / today | on | "Reminder: plan ahead" |
| Phase tip (1/day, 9 am) | on | "Today's tip" |
| Hygiene timer (every 4–6 h during period, user-set) | opt-in | "Time for a break" |
| Water (every 2 h, 9–21) | opt-in | "Drink up" |
| Medicine / supplement | opt-in | "Your 8 pm reminder" |
| SafeWalk check-in / backup | always during a walk | "Check-in" |
| Circle: "She started SafeWalk / SOS / is safe" | push to members | — |
| Guardian: nearby alert (full-screen intent, 45 s) | guardians only, in their hours | — |
| Pregnancy: weekly mother check-in, ANC visit, test due | mode on | "Appointment" |
| Monthly "How HerSafety is doing" | opt-in | — |

Quiet hours, per-category toggles, and a "shared phone" switch that strips all content from lock-screen previews.

---

## 5. Architecture changes

- **Expo dev-client** (we leave Expo Go): needed for Quick Settings tile, widget, foreground service, push, full-screen guardian alerts. EAS is already set up (`windows/8-BUILD-APK.bat`).
- **Push:** Expo Push (FCM under the hood) — free. Token stored per device in Supabase; circle alerts fan out from an edge function.
- **Server SMS:** edge function `notify` → MSG91/Fast2SMS (India DLT template registration required; ~₹0.20/SMS). Only for contacts without the app, only on SOS/SafeWalk start. Budget cap per account.
- **Supabase schema v2:** `devices`, `circles`, `circle_members` (role, permissions, push token), `alerts` (kind, state, started_at, resolved_at, outcome: real/test/false/duress), `alert_recipients` (channel, sent/delivered/seen/responded timestamps), `guardians` (verified, trained, availability, geohash), `guardian_alerts` (cascade position, accepted_at, arrived_at), `reports` (anonymous spots), `events` (anonymised metrics). RLS on everything; secret-token model from v1 kept for the live page.
- **Pain + pregnancy data stay on-device** (SQLite via expo-sqlite, encrypted at rest) — never uploaded; the doctor pack is generated locally.
- **Clinical rules** live in `src/clinical/*.ts` as plain, tested tables (symptom → action → urgency → helpline), reviewed by a doctor; the LLM only explains, never decides urgency.
- **Metrics:** `events` rows carry no location, no identity; 24-hour bucketed counts only.

---

## 6. Build order (Cursor sprints)

| Sprint | Goal | Done when |
|---|---|---|
| **S0 – Foundations (2 days)** | Dev-client, design tokens, illustration library, 5-tab navigation from v3, Home rebuilt | tsc + tests green; web screenshots of all 5 tabs match the canvas |
| **S1 – SOS v2 (4 days)** | State machine, delivery pipeline (push + SMS provider + composer), recipient status UI, test mode, duress PIN, silent mode, Quick Settings tile + pinned notification + widget, battery-saver fixer | Live test: alert reaches a second phone with the app in < 5 s; status shows "seen"; tile works from lock screen |
| **S2 – Circle v2 + Guardians (5 days)** | Invite links, roles, acknowledgements; guardian onboarding (verify, train, pledge, hours), geohash matching, 3-nearest cascade, accept/respond/arrived screens, masked contact (in-app first), reports | Two-phone demo: SOS → guardian alert in < 10 s → accept → meeting point → "Help has arrived" |
| **S3 – Care v2 (4 days)** | Today's care by phase, hygiene/water/medicine reminders, Pain Intelligence diary + trends + red-flag guide, doctor pack PDF | 3-cycle seed data produces a trend card and a correct "see a doctor" prompt; PDF opens |
| **S4 – Expecting mode (4 days)** | Life stage, mother-first weekly timeline, danger-sign guide, care checklist + "what am I missing", support tasks, entitlements explainer; Ask-AI prompts for the new stage | Clinical rules table passes its tests; a reviewer doctor signs off the copy |
| **S5 – Trust & release (3 days)** | Privacy centre, shared-phone mode, DPDP consent, metrics dashboard card, accessibility pass, Play assets, closed test | 7-TEST-BACKEND 100%, 20-person closed test running |

Every sprint ends with: tests, a 60-second screen recording, `docs/FEATURE-REVIEW.md` updated, push to GitHub.

---

## 7. What we will not do (and say so)

- Claim to be an emergency service. 112 is the emergency service; we get her there faster.
- Send SMS silently (Play forbids it), detect crime with "AI", or score people.
- Show a guardian her name, number or exact location before acceptance.
- Upload her cycle, pain or pregnancy data. Ever.
- Ship a feature we haven't rehearsed on a ₹8,000 phone with battery saver on.

---

## 8. Validation before and during the build

- 15–20 conversations: students (Pune colleges), working women who commute after 8 pm, 5 pregnant women, 2 gynaecologists, 1 police control-room contact. Script in `docs/VALIDATION-INTERVIEWS.md`.
- Weekly: run `windows/5-TEST-SAFE-ROUTE.bat`, `windows/7-TEST-BACKEND.bat`, and the new `windows/11-TEST-SOS-DELIVERY.bat` (two-device delivery timing).
- Public metrics page after closed test.

*Research backing this plan: AP Shakthi/Disha funnel and CAG Himmat audit (user's safety-app report, Dec 2026); Trépanier 2023 menstrual-pain app review; 2025 menstrual app evaluation (PMC12117836); 2023 pregnancy app review (PMC9858738); IJMR endometriosis qualitative study; Scotland Transport "There's an app for that" limitations; PulsePoint verified-responder studies; Google Play SMS/Call-log and Contacts permission policies (2026).*
