# Tasks
- [~] 1. Storage: done with AsyncStorage (`src/lib/storage.ts`: profile, cycle, contacts). Move cycle logs to expo-sqlite when building Log Today.
- [x] 2. Languages: `src/lib/i18n.ts` (en, hi, mr, ta, bn, te) + test that every language has every key. Noto fonts for Indic scripts still to add.
- [x] 3. Components: `src/components/ui.tsx`, `src/components/onboarding.tsx` (Step, Choice, Stepper).
- [x] 4. Welcome + language picker — `src/app/onboarding/index.tsx`.
- [ ] 5. Sign Up / Verify (Supabase magic link or anonymous) — not needed for the demo; add for Guardian Network.
- [x] 6. Life Stage (`stage.tsx`) and Your Cycle (`cycle.tsx`); pregnancy/menopause skip the cycle step.
- [x] 7. Safety Circle (`circle.tsx`).
- [x] 8. Privacy Promise + location permission (`privacy.tsx`); first launch redirects to onboarding from `(tabs)/_layout.tsx`.
- [ ] 9. Translate Care tab, Ask, Circle, Fake call and Safety lists (keys go in `en` first).
