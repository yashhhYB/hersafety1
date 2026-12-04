# AI with Adaption — screen 24 Ask HerSafety + smart insights (SLAY HACKS "meaningful AI")

1. WHEN she asks a question in any of the 6 languages THE SYSTEM SHALL answer in that language via Supabase Edge Function `supabase/functions/ask` (Adaption Responses API, `store: false`).
2. IF the AI marks a message `urgent` THEN THE SYSTEM SHALL show Call 112 / 181 above the answer.
3. IF the AI marks `seeDoctor` THEN THE SYSTEM SHALL show "Please see a doctor soon" and the doctor-summary share.
4. THE SYSTEM SHALL send only the question and life stage — never name, phone, location or cycle history — unless she taps "Use my cycle data" (then only anonymised averages).
5. Smart Insight: weekly, THE SYSTEM SHALL turn anonymised averages into 2 short tips in her language.
6. THE SYSTEM SHALL rate-limit (10/min) and fall back to a second model (gemma-4-31b-it → qwen3.5-397b).
7. Stretch (Adaption Adaptive Data): build a small Hinglish/Marathi period-and-safety Q&A dataset and show answer quality before/after in the demo.
