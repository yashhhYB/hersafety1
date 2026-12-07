# Release — Play Store-ready build and hosted pages

## R1 Hosted pages
- THE SYSTEM SHALL host the family live page and the privacy policy as static files on Vercel (or GitHub Pages) from the `docs/` folder.
- THE SYSTEM SHALL NOT rely on Supabase to serve HTML (Edge Functions and Storage both rewrite text/html to text/plain on the default domain); the `pages` function only redirects short links to `PAGES_BASE`.
- WHILE no page URL is configured THE SYSTEM SHALL fall back to a Google Maps link in SOS/SafeWalk SMS.

## R2 Build configuration
- `preview` profile SHALL produce an installable APK; `production` SHALL produce a Play `.aab` with auto-incremented versionCode; both SHALL embed the public Supabase values.
- The app SHALL request only permissions its features use and SHALL block camera, microphone, contacts and SMS-reading permissions.

## R3 Verification from the owner's PC
- `windows/7-TEST-BACKEND.bat` SHALL check, with the anon key only: Ask-AI function (EN + HI, helpline present), live-share round trip incl. route + wrong-secret refusal + no direct table read, and that both hosted pages return `text/html`.

## R4 Store compliance
- A privacy policy URL, data-safety answers and a background-location declaration SHALL be documented in `docs/RELEASE-CHECKLIST.md`.
