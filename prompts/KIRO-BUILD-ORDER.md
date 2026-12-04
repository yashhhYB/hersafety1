# Paste these into Kiro, in order

Kiro reads `.kiro/steering` and `AGENTS.md` automatically, so prompts stay short.
After each one: try it on your phone (Expo Go), then commit.

## Today (3 Dec)
**P1 — check setup**
> Read AGENTS.md, .kiro/steering and .kiro/specs. Run `npm install`, `npm test`, `npx tsc --noEmit`. Tell me in 3 lines what works and what's next.

**P2 — onboarding** (spec 01)
> Implement spec 01-onboarding tasks 1–8 as screens under src/app/onboarding/. Use expo-sqlite for cycle settings. Use `npx expo install` for any package and tell me before adding one. First launch goes to onboarding; afterwards to Home.

**P3 — live location + SafeWalk** (spec 03, the hero of the demo video)
> Implement spec 03 tasks 1–5. Use the Supabase MCP to create live_shares with RLS. SafeWalk must keep sharing with the screen off (expo-location background task). Run the safety hook.

**P4 — build the APK**
> Check app.json and eas.json are correct, then give me the exact commands to make the Android preview APK with EAS.

## Tomorrow (4 Dec, submit before 3:30 AM on 5 Dec)
**P5 — period care** (spec 02)
> Implement spec 02 tasks 1, 3, 4, 5: Calendar, Log Today (bottom sheet), separate screens for Cramp Relief, Mood, Water (with daily reminders) and Move.

**P6 — languages**
> Add i18next with en, hi, mr for every screen so far (then ta, bn, te). Language picker in onboarding + settings.

**P7 — Discreet + Midnight mode** (spec 04 tasks 5, 6)

**P8 — README + tests**
> Write README.md for Devpost. Include:
> - the problem (NFHS-5: 77% never sought help);
> - features and screenshots;
> - the tech stack;
> - how Kiro was used (specs, steering, hooks, MCP, property tests);
> - the APK install link and how to run it.
>
> Add a Maestro flow: Home → SOS hold → countdown → Cancel.

## After Kiroween — for SLAY HACKS
- Spec 05 Guardian Network (seeded demo guardians, all safeguards).
- Spec 04 Vault + Report.
- Spec 02 Insights / Learn / life-stage modes.
- Spec 07 Notifications / Settings / Log out.
- Adaption stretch: a Hinglish/Marathi dataset with a before/after comparison.

## Video under 3 min
1. **0:00** — problem, with one statistic.
2. **0:20** — onboarding in Marathi.
3. **0:45** — Home and cramp relief.
4. **1:10** — shake the phone, then SOS, then the SMS arriving on a second phone.
5. **1:40** — SafeWalk and the Nearby map.
6. **2:05** — Ask HerSafety in Hindi.
7. **2:25** — the `.kiro` specs, hooks and tests.
8. **2:50** — close.
