---
inclusion: always
---
# Folder structure
```
src/
  app/                    Expo Router screens (every file = a screen)
    _layout.tsx           fonts, splash, Stack
    (tabs)/_layout.tsx    5 tabs: Home, Care, SOS, Circle, Safety (+ shake-to-SOS)
    (tabs)/index.tsx      13 Home
    (tabs)/care.tsx       16 Period Care hub (cramps, mood, water, exercise)
    (tabs)/sos.tsx        26 SOS Countdown
    (tabs)/guardians.tsx  Safety Circle + 35 Guardian Network
    (tabs)/safety.tsx     25 Safety Hub + 31 Nearby Help + 33 Helplines
    sos-active.tsx        27 SOS Active
    fake-call.tsx         30 Fake Call
    ask.tsx               24 Ask HerSafety AI
    onboarding/…          01–12 (to build)
  components/             ui.tsx (Screen, H1, Body, Button, Card), NearbyMap.tsx
  lib/                    pure logic + tests: cycle.ts, sos.ts, nearby.ts, storage.ts, ai.ts
  data/                   helplines.json (offline), tips.json
  locales/                en/hi/mr/ta/bn/te.json
  theme.ts                colours + fonts from Figma
supabase/functions/ask    Adaption AI edge function
supabase/migrations       SQL (RLS on every table)
assets/images             app icon, splash
.kiro/                    steering, specs, hooks — commit this
```
- Name screens after the Figma frame number in a comment at the top.
- Logic in `src/lib` as pure functions with `*.test.ts` next to them; screens only render.
