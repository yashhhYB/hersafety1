# Switch on Supabase (live location links + live Adaption AI) — about 15 minutes

Everything is already written and tested:
- **Database:** `supabase/migrations/20261203000000_live_shares.sql`. It was tested on Postgres 16: strangers can't read it, wrong secrets are rejected, and shares expire.
- **AI function:** `supabase/functions/ask/index.ts`, with 4 Deno tests.
- **Family live page:** `docs/live/index.html`. It uses a free OpenStreetMap map and needs no key.
- **App:** `src/lib/live.ts`. It falls back to a Google Maps link when Supabase is off.

You only connect your own account. Use a **personal** Supabase account, not the Tax Manntri one.

## Step 1 — Create the project (you, in the browser)
1. Go to supabase.com, then **Sign up** with your personal email.
2. Click **New project**. Name it `hersafety`, set Region to **Mumbai (ap-south-1)**, and choose the Free plan.
3. Wait about 2 minutes until it shows "Healthy".

## Step 2 — Connect Kiro to that account
- Kiro already has the Supabase connection in `.kiro/settings/mcp.json`.
- In Kiro, open the **MCP servers** panel, find `supabase`, and click **Connect / Authenticate**. Sign in with the **new** account.

## Step 3 — Paste these prompts into Kiro chat, one at a time

**S1 — database**
> Using the Supabase MCP, find my project named "hersafety". Apply the migration in `supabase/migrations/20261203000000_live_shares.sql` exactly as written (apply_migration, name "live_shares"). Then run `supabase/tests/live_shares_smoke.sql` with execute_sql and show me the result. It must say "ALL LIVE-SHARE CHECKS PASSED". Then run the security advisor and tell me about any warnings.

**S2 — AI function**
> Using the Supabase MCP, deploy the edge function `ask` from `supabase/functions/ask/index.ts` with verify_jwt = false. The function has its own rate limit and keeps the key server-side. Don't upload index.test.ts.

**S3 — Adaption key: you do this one, not Kiro**
- Supabase dashboard: **Edge Functions → Secrets → Add new secret**.
- Name it `ADAPTION_API_KEY`. For the value, paste your key from your own `.env` file.
- Or in Kiro's terminal: `npx supabase login`, then `npx supabase link`, then `npx supabase secrets set --env-file .env`.
- ⚠️ Never paste the key into Kiro chat or Claude chat.

**S4 — connect the app**
> Using the Supabase MCP, get the project URL and the publishable (anon) key for "hersafety". In `.env`, set:
> - `EXPO_PUBLIC_SUPABASE_URL`
> - `EXPO_PUBLIC_SUPABASE_ANON_KEY`
>
> Keep the existing ADAPTION_API_KEY line untouched. In `docs/live/index.html`, replace `SUPABASE_URL` and `SUPABASE_ANON_KEY` with the same two values. Don't print the Adaption key.

**S5 — free hosting for the family's live page (GitHub Pages)**
1. Push the project to a **public** GitHub repo named `hersafety` (Kiroween needs it public anyway).
2. On GitHub, go to the repo's **Settings → Pages**. Set Source to "Deploy from a branch", Branch to `main`, and folder to `/docs`. Click Save.
3. After about 1 minute, the page is live at `https://<your-github-name>.github.io/hersafety/live/`.

> In `.env` set `EXPO_PUBLIC_LIVE_PAGE_URL=https://<my-github-name>.github.io/hersafety/live/`

## Step 4 — Restart and test
1. Close the black Expo window and double-click **2-RUN-ON-PHONE** again. The app only reads `.env` when it starts.
2. In the app, start a **SafeWalk** for 1 minute. The SMS now says "Track me live: …github.io/hersafety/live/?t=…".
3. Open that link on another phone. You should see the pink dot on the map, moving as you walk.
4. Tap **I've arrived safely**. The page then says she stopped sharing.
5. In **Ask HerSafety**, the answers should now say "Answered by Adaption AI".

## If something goes wrong
- **The SMS still shows a maps.google link:** one of the 3 `EXPO_PUBLIC_` values is missing, or you didn't restart Expo.
- **The page says "not found":** the anon key or URL in `docs/live/index.html` is wrong.
- **Ask still says "built-in guide":** the secret isn't set, or the `ask` function isn't deployed. Ask Kiro to check the function logs.
