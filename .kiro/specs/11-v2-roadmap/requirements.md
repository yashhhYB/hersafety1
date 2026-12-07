# v2 roadmap — requirements (summary; full plan in docs/dev/UPGRADE-PLAN-v2.md)

- R1 SOS SHALL be triggerable from the lock screen (Quick Settings tile, pinned notification, widget) and SHALL show per-recipient delivery state (sent/delivered/seen/responded).
- R2 SOS SHALL offer a 3-second cancel, a test mode, a silent mode and a duress PIN; outcomes SHALL be logged as real/test/false/duress.
- R3 Delivery SHALL use push → server SMS → SMS composer, never the SEND_SMS permission.
- R4 Circle members SHALL be able to acknowledge and reply with one tap; the woman SHALL see it live.
- R5 Guardians SHALL be verified women 18+, alerted 3 at a time within 1 km with rough area only, cascading every 45 s, exact meeting point only after acceptance; every step logged; misuse → removal.
- R6 Care SHALL include a pain diary (location, intensity, type, impact, relief), trends after 3 cycles, explicit red-flag rules and a doctor-ready PDF; nothing uploaded.
- R7 An "Expecting" life stage SHALL provide a mother-first weekly timeline, explicit danger-sign rules, a care checklist with "what am I missing", support tasks without health data, and entitlements information.
- R8 Privacy centre, shared-phone mode and anonymised opt-in metrics SHALL ship before Play release.
