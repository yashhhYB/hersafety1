# Onboarding — Figma screens 01–12

## User stories & acceptance criteria (EARS)
1. WHEN the app opens for the first time THE SYSTEM SHALL show Splash for 1.5 s, then 3 intro slides with Skip.
2. WHEN she signs up THE SYSTEM SHALL accept email magic link or "Continue without account" (anonymous Supabase session). No real name required.
3. WHEN she picks a language THE SYSTEM SHALL switch all text immediately (en, hi, mr, ta, bn, te) and save it.
4. WHEN she picks a life stage (Teen, Young adult, Married, Trying to conceive, Pregnant, Postpartum, Menopause) THE SYSTEM SHALL save it on device and tailor Home.
5. IF life stage is Teen THEN THE SYSTEM SHALL turn on Teen Mode rules (see safety steering).
6. WHEN she enters last period date, cycle length and period length THE SYSTEM SHALL save to expo-sqlite on the phone only.
7. WHEN she adds Safety Circle contacts (1–5, name + phone) THE SYSTEM SHALL save them on device and let her choose SOS triggers (hold button, shake, volume-button trigger later via native module).
8. WHEN permissions screen shows THE SYSTEM SHALL explain each one (location, notifications, microphone) before the browser prompt.
9. THE SYSTEM SHALL show the Privacy Promise screen and require "I understand" before Home.
