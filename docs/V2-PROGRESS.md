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
