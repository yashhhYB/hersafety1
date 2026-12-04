# Feature hardening — make every feature fast, reliable and honest

A review of every feature (see `docs/FEATURE-REVIEW.md`) found these gaps. Requirements in EARS format.

## R1 SOS must not wait for perfect GPS
- WHEN SOS fires THE SYSTEM SHALL use a fresh GPS fix only if it arrives within 6 s, otherwise the last known position (≤ 10 min old), and SHALL NOT block the SMS on GPS.
- IF the position is the last known one THEN THE SYSTEM SHALL say so ("live sharing will update it").
- THE SYSTEM SHALL never throw from location code (permission denied, GPS off, timeouts).

## R2 Make noise when she can't type
- WHEN she taps "Sound loud alarm" THE SYSTEM SHALL repeat a spoken call for help in her app language and vibrate in a long strong pattern until she stops it or leaves the SOS screen.

## R3 SafeWalk must survive the app being closed
- WHEN SafeWalk starts THE SYSTEM SHALL schedule two local notifications: at the arrival time and at the end of the 60 s grace period.
- WHEN she taps the second notification THE SYSTEM SHALL open the SOS countdown.
- WHEN she arrives or the SOS is sent THE SYSTEM SHALL cancel both notifications.

## R4 Nearby help must work when a free server is busy or she is offline
- THE SYSTEM SHALL try at least 3 free Overpass mirrors with a 12 s timeout each.
- THE SYSTEM SHALL reuse results for ~1 km cells for 10 min and show saved results (≤ 24 h) when offline, labelled as saved.
- THE SYSTEM SHALL drop non-help places and duplicates, sort nearest first, and offer Call when OSM has a phone number, plus filter chips.

## R5 Period predictions must learn
- WHEN she has logged periods THE SYSTEM SHALL use her latest logged start, her real average cycle (≥ 2 cycles) and her real period length, never moving the start backwards, lengths clamped (21–45, 2–10).

## R6 Adaption answers must be grounded, in her language, readable and fast enough
- THE SYSTEM SHALL ask the Adaption stack `stack/hersafety-guide` with `file_search` over dataset `ee0e0119…` first, then plain models as backup; `store:false`; memory and self-improvement OFF.
- THE SYSTEM SHALL tell the model which language to answer in (script detection + Marathi markers + Hinglish).
- THE SYSTEM SHALL strip Markdown and citation marks and return how many dataset sources grounded the answer.
- WHEN she asks THE SYSTEM SHALL show the offline answer instantly and replace it with the live answer when it arrives, giving up after 25 s.
- Danger words SHALL always add Call 112, whichever engine answered.
