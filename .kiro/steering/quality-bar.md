---
inclusion: always
---
# Quality bar for every feature

Before a feature is "done", Kiro must check it against these budgets and add a test for each:

| Area | Budget / rule |
|---|---|
| SOS | SMS app opens within **8 s** of the countdown ending, even with GPS off or indoors. Never throws. |
| SafeWalk | Check-in still reaches her if the app is closed (local notification). Auto-SOS only after a 60 s "Are you OK?". |
| Safe route | Routes in < 25 s on 4G; at night the lit, busy main road wins if ≤ 1.5× the fastest time. Never show a score when safety data failed to load — say so and offer Try again. Off-route ask only after 45 s, once. |
| Nearby help | Answer or a clear message within **40 s** worst case (3 mirrors × 12 s); cached list when offline. |
| Ask HerSafety | Instant offline answer (< 100 ms); live Adaption answer replaces it or is abandoned at **25 s**. Always in her language; danger → Call 112. |
| Period | Predictions learn from logs; never diagnose; doctor flags only. |
| Privacy | No name/phone/location sent to AI. Adaption `store:false`, stack memory OFF, self-improvement OFF. Health data stays on the phone. |
| Offline | Helplines, SOS SMS, calculator, diary, offline answers work with no internet. |
| Cost | Only free tiers: OpenStreetMap/Overpass/OSRM, Supabase free, GitHub Pages, Expo Go/EAS free, Adaption credits. No new paid APIs. |
| Dependencies | Prefer what is already installed; a new native package needs a new dev build — justify it in the spec. |

Every new pure function in `src/lib` gets a fast-check property test. Every safety-critical path gets a "never throws" test.
