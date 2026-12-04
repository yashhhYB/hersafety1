# HerSafety mobile app — start here (plain English)

This is a **real phone app** for Android and iPhone (Expo + React Native).
Already working:
- Home: cycle ring, today's tip and shortcuts.
- Care: cramp relief, mood swings, water tracker and exercise by cycle phase.
- SOS: hold the button or **shake the phone 3 times** for a 3-2-1 countdown with Cancel. It then opens your SMS app pre-filled for your Safety Circle (with your location) and shows a big Call 112 button.
- Circle: add up to 5 trusted people.
- Safety: nearby police, hospitals and pharmacies on a free map with a "Go" button, helplines that work offline, and a fake call.
- Ask HerSafety: AI answers via Adaption.
- 9 automatic tests pass.

## 1. Open it in Kiro (5 min)
1. Unzip into `C:\Users\<you>\projects\hersafety-mobile`.
2. Kiro → **File → Open Folder** → `hersafety-mobile`.
3. In Kiro's terminal:
   ```
   npm install
   npm test
   ```

## 2. See it on your phone today (Expo Go — quickest)
1. On your Android phone, install **Expo Go** from the Play Store.
2. In Kiro's terminal: `npx expo start` → a QR code appears.
3. Scan it with Expo Go (phone and laptop on the same Wi-Fi; if not, use `npx expo start --tunnel`).
4. Everything works except the map picture: Expo Go can't show it, so you'll see a note and the list instead.

## 3. Make the real installable app (APK) — free
1. Make a free account at **expo.dev**.
2. In Kiro's terminal:
   ```
   npx eas-cli@latest login
   npx eas-cli@latest build -p android --profile preview
   ```
3. Wait about 15 minutes. You get a link and a QR code. Open it on any Android phone → Install. This version includes the map.
   Put this link in your Devpost submission so judges can install it.
4. To keep testing changes quickly with the map: `--profile development` once, install it, then `npx expo start`.
5. iPhone: building for iPhone needs an Apple Developer account ($99/year). For the hackathon, show Android in the video; iPhone users can try it in Expo Go.

## 4. Turn on live location links + live AI (Supabase) — free
Follow **prompts/KIRO-SUPABASE-SETUP.md** (about 15 minutes, use a personal Supabase account). The old steps below are kept for reference.

### Old notes
1. Create a project on supabase.com (free plan).
2. Copy `.env.example` to `.env` and paste the Supabase **URL** and **anon public key**. These two are safe to put in the app.
3. In Kiro's terminal, put your Adaption key **as a Supabase secret**, typed only in the terminal:
   ```
   npx supabase login
   npx supabase link --project-ref <your-project-id>
   npx supabase secrets set ADAPTION_API_KEY=<paste here, in the terminal only>
   npx supabase functions deploy ask --no-verify-jwt
   ```
⚠️ Never paste the Adaption key into chat, Kiro prompts or any file in the project.

## 5. Build the rest with Kiro
Paste the prompts from `prompts/KIRO-BUILD-ORDER.md` one by one.

## Deadlines
- **Kiroween: 5 Dec 2026, 3:30 AM IST.** You need:
  - a public GitHub repo with the `.kiro` folder;
  - the MIT license (included);
  - a video under 3 minutes;
  - the APK link.
- **SLAY HACKS:** confirm the date and whether non-students can enter with the organisers.
