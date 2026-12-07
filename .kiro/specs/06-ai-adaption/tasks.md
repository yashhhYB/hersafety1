# Tasks
- [x] 1. `supabase/functions/ask` (live Adaption model, store:false). Needs a PERSONAL Supabase project + secret ADAPTION_API_KEY.
- [x] 2. Ask screen with suggestions, urgent (112) and see-doctor states, source label (live / offline).
- [x] 3. Adaption dataset `ee0e0119-0404-4fe8-81a9-4dd58b05dc2f`: 200 India-specific period + safety Q&A rows, 30% translated to hi/mr/ta/bn/te.
- [x] 4. Offline answer engine `src/lib/kb.ts` (multilingual matching + danger-word detection in 6 languages) — tested.
- [ ] 5. Run `windows/3-PULL-ADAPTION-AI.bat` to download the dataset into `src/data/kb.json` once Adaption finishes.
- [ ] 6. (Stretch) Fine-tune with AutoScientist on the dataset; compare answers before/after for the demo video.
