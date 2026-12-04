---
inclusion: always
---
# Safety & privacy rules — never break these

1. **112 first.** Every SOS, guardian and AI-urgent screen shows "Call 112" as the biggest button.
2. **SOS must be cancellable** (3-second countdown) and must still work with no internet (tel: link + bundled helplines).
3. **Cycle, mood, symptoms, vault = device only** (expo-sqlite). Never send to Supabase or the AI with a name attached.
4. **AI never stores**: Adaption calls use `store: false`; no logging of questions.
5. **Guardian network safeguards** (design until fully built):
   - Women only, 18+, ID-verified (DigiLocker) before they can receive alerts.
   - Guardians see only *approximate* location (≈500 m) until the woman accepts their help.
   - Phone numbers masked; no direct chat history kept.
   - "Report misuse" on every guardian card; 2 reports = paused.
   - A guardian is never a replacement for police — the alert also tells her to call 112.
6. **Discreet mode** opens as a calculator; PIN unlocks the real app.
7. Teen Mode (13–17): no guardian network, no pregnancy content, parent/trusted-adult contact suggested.
8. Health text is general information; show "Not medical advice — see a doctor if…" on care screens. Get a doctor to review before launch.
9. Location sharing always shows a visible "Sharing live" banner with Stop.
