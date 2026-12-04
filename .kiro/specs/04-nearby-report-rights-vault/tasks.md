# Tasks
- [ ] 1. Add filter chips + caching to screen 31 Nearby Help (already started).
- [x] 2. Screen 32 → Incident diary (`src/app/diary.tsx`, `src/lib/diary.ts`): time-stamped notes, optional location, share as text (IST). PDF export still to add.
- [ ] 3. Screen 33 Rights & Helplines (offline).
- [ ] 4. `src/lib/vault.ts` encrypt/decrypt with property test: decrypt(encrypt(x, pin), pin) === x; wrong PIN fails. Screen 34 Private Vault.
- [x] 5. Screen 41 Discreet Mode: real calculator (`src/app/calculator.tsx`, safe evaluator in `src/lib/discreet.ts`, property-tested), PIN in expo-secure-store, relocks after 2 min in background.
- [ ] 6. Screen 42 Midnight Mode theme.
