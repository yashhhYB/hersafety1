# HerSafety — release checklist (Play Store + hackathons)

Everything below is either already done ✅ or is a step only the account owner can do 🧑‍💻 (logins, payments, uploads).

## Backend (Supabase project `hersafety`, ap-south-1 Mumbai) ✅
- Database: `live_shares` table, RLS on, no direct access; RPCs `start/update/stop_live_share`, `set_live_route`, `set_off_route`, `get_live_share` — security-tested (wrong secret refused, 400-point cap, 6 h expiry).
- Edge function `ask` (Adaption AI, grounded on the HerSafety dataset) — secret `ADAPTION_API_KEY` set by the owner in the dashboard.
- Edge function `pages` — short links that redirect to the hosted pages.
- Edge function `pages` — short links (`/functions/v1/pages/live?t=…`) that redirect to the hosted pages once the `PAGES_BASE` secret is set.

## Hosted pages 🧑‍💻 one-time (2 minutes)
Supabase cannot serve HTML pages (both Edge Functions and Storage deliberately send HTML as plain text on the default domain), so the two small pages live on free Vercel static hosting.
1. ✅ Done (4 Dec 2026). To update the pages later: edit `docs/` and double-click `windows/6-PUBLISH-PAGES.bat` (Vercel project `hersafety-pages`).
2. ✅ Done: live at `https://hersafety-pages.vercel.app` and wired into `.env` as `EXPO_PUBLIC_LIVE_PAGE_URL=https://hersafety-pages.vercel.app/live/` and into `eas.json` (both build profiles).
   - family live page → `https://hersafety-pages.vercel.app/live/?t=<token>`
   - privacy policy → `https://hersafety-pages.vercel.app/privacy`
3. Double-click `windows/7-TEST-BACKEND.bat` → `docs/BACKEND-LIVE-TEST.md` should show all checks ✅.
Alternative: after pushing the repo to GitHub, turn on GitHub Pages for the `docs` folder — same files, same links under `https://<user>.github.io/<repo>/`.
Until a page URL is set, SOS/SafeWalk SMS fall back to a plain Google Maps link, so nothing breaks.

## App configuration ✅
- `app.json`: package `app.hersafety`, version 1.0.0 / versionCode 1, adaptive icon, splash, only the permissions the features need (location incl. background for SafeWalk, notifications, vibrate, foreground service); camera/microphone/contacts/SMS-reading explicitly blocked.
- `eas.json`: `preview` = APK for testers (Kiroween judges), `production` = Play Store `.aab` with auto-increment; both carry the public Supabase values. `submit.production` = internal testing track, draft.
- `.env` on the PC holds the same public values + the private keys; never committed.

## Build 🧑‍💻
- APK (for Devpost / testers): `windows/8-BUILD-APK.bat` — hands-free (reads `EXPO_TOKEN` from `.env`). First build queued 4 Dec 2026: https://expo.dev/accounts/yashhhyb/projects/hersafety/builds/6e78852d-18bb-4767-b4c3-2b6fa2fe6032 (free-tier queue can take 30–90 min).
- Play Store bundle: `windows/9-BUILD-PLAYSTORE.bat` → `.aab`, also hands-free. The upload keystore was generated and is stored by EAS (project `@yashhhyb/hersafety`).

## Play Console 🧑‍💻
1. Create app → Category: Health & Fitness (or Lifestyle) → Free.
2. **Store listing**: title "HerSafety — Period care & safety", short description (80 chars max):
   `Period care + SOS, SafeWalk safe routes, live link for family. 6 Indian languages.`
   Full description: use the first section of `docs/SUBMISSION.md`. Screenshots: `docs/screens/` (web export) or phone screenshots.
3. **Privacy policy URL**: `https://hersafety-pages.vercel.app/privacy`.
4. **Data safety form**: Location — collected, shared only with user-chosen contacts, not for ads, user can request deletion (auto-deleted in 6 h); Messages (SMS) — not collected (app opens the SMS app); no analytics SDKs; data encrypted in transit; no account required.
5. **Permissions declaration**: `ACCESS_BACKGROUND_LOCATION` → core feature "SafeWalk live sharing while the screen is off"; record a 30 s video showing the in-app prompt and the SafeWalk screen. `FOREGROUND_SERVICE_LOCATION` → same.
6. **Content rating** questionnaire: reference to menstruation/health information, no violence, no user-generated public content.
7. **Target audience**: 13+ (do not tick "designed for children").
8. Upload `.aab` to **Internal testing** → add your own email as tester → install from the Play link → run through SOS (with a test contact), SafeWalk, Ask AI.
9. Promote to **Closed testing** (Google requires 12+ testers for 14 days for new personal developer accounts) → then Production.

## Hackathon submission 🧑‍💻 (Kiroween: 5 Dec 2026, 3:30 AM IST)
- Repo public with `/.kiro` (specs 01–09, steering, hooks) and MIT `LICENSE` ✅ in the folder — push with GitHub Desktop or `git push`.
- Video < 3 min — script in `docs/SUBMISSION.md`.
- APK link from step above; Devpost text from `docs/SUBMISSION.md`.

## Keep it healthy
- `windows/1-SETUP.bat` runs tests + type-check; `windows/5-TEST-SAFE-ROUTE.bat` and `windows/7-TEST-BACKEND.bat` are live checks you can re-run any time.
- Rotating keys: anon key is public by design; the Adaption key lives only in Supabase secrets and `.env`; the service-role key only in `.env`.
