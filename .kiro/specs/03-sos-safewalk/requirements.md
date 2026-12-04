# SOS, SafeWalk, Fake Call — Figma screens 25–30

1. WHEN she presses and holds SOS for 1 s, or shakes the phone hard 3 times THE SYSTEM SHALL start a 3-2-1 countdown with a large Cancel.
2. WHEN the countdown ends THE SYSTEM SHALL: get GPS, create a live-share link (Supabase `live_shares`), open the SMS app pre-filled for the whole Safety Circle (expo-sms) with the link, WhatsApp as fallback, and show big "Call 112".
3. IF there is no internet THEN THE SYSTEM SHALL still show Call 112 / 181 and an SMS with plain GPS coordinates.
4. WHILE SOS is active THE SYSTEM SHALL update location every 15 s to the live share and show a "Sharing live · Stop" banner.
5. WHEN she starts SafeWalk with a destination THE SYSTEM SHALL draw the walking route (OSRM), share live with chosen contacts and expect arrival by ETA + 10 min.
6. IF she has not arrived or tapped "I'm safe" by then THEN THE SYSTEM SHALL ask "Are you OK?" for 60 s and then trigger SOS.
7. WHEN she starts Fake Call THE SYSTEM SHALL show a realistic incoming-call screen after the chosen delay (10 s/1 min/5 min) with vibration, ringtone (expo-audio) and a spoken voice (expo-speech) — already started in `src/app/fake-call.tsx`.
8. Shake detection (expo-sensors) is already in `src/lib/useShakeToSos.ts`; SafeWalk SHALL keep sharing with the screen off (expo-location background task + expo-task-manager, Android foreground-service notification).
