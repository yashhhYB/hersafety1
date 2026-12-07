# Tasks — release
- [x] 1. `docs/privacy.html`, `docs/index.html`, `docs/vercel.json`
- [x] 2. Finding: Supabase Edge Functions AND Storage send text/html as text/plain on the default domain (anti-phishing) → pages must be hosted on Vercel/GitHub Pages. Leftover read-only bucket `site` can be deleted in the dashboard.
- [x] 2b. `windows/6-PUBLISH-PAGES.bat` → `npx vercel deploy docs --prod`; live at https://hersafety-pages.vercel.app (privacy + family page verified in a browser)
- [x] 3. `pages` edge function → 302 redirects to the Vercel pages (`PAGES_BASE` env overrides)
- [x] 4. `liveLink` supports file URLs (test added)
- [x] 5. `app.json` release fields + blocked permissions; `eas.json` preview/production/submit; `windows/8-BUILD-APK.bat`, `windows/9-BUILD-PLAYSTORE.bat`
- [x] 6. `scripts/test-backend.mjs` + `windows/7-TEST-BACKEND.bat` → `docs/BACKEND-LIVE-TEST.md`
- [x] 7. `docs/RELEASE-CHECKLIST.md`
- [ ] 8. Owner: service-role key → publish pages → run backend test → EAS builds → Play Console
