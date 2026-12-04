# Nearby Help, Report, Rights, Vault, Discreet — Figma screens 31–34, 41, 42

1. Nearby Help SHALL show police, hospitals, pharmacies within 3 km from Overpass (already in `src/lib/nearby.ts`), with filter chips, distance, Call (if phone tag) and Go (maps link). Cache 10 min.
2. Report Anonymously SHALL let her describe what happened, when, where (approx), and export a dated PDF (expo-print + expo-sharing) or text she can send to police/NCW. Nothing uploaded unless she taps Send.
3. Rights & Helplines SHALL work offline from `src/data/helplines.json`, plus short plain-language rights (domestic violence act, workplace POSH/SHe-Box, cyber 1930, Zero FIR) in 6 languages.
4. Private Vault SHALL store photos/audio/notes encrypted on device (expo-crypto + key in expo-secure-store, unlocked with PIN/fingerprint via expo-local-authentication). Export with timestamp + SHA-256 hash (helps evidence under BSA Section 63 — needs a certificate; say so).
5. Discreet Mode SHALL make the app open as a working calculator screen; typing PIN + "=" opens HerSafety. (Changing the home-screen icon to a calculator: expo-alternate-app-icons / dynamic icon, stretch.)
6. Midnight Mode (Kiroween) SHALL be a dark theme that auto-turns on 10 PM–6 AM with SafeWalk shortcut on Home.
