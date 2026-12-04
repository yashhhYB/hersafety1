// Publishes docs/index.html, docs/privacy.html and docs/live/index.html to the public Supabase Storage bucket "site".
// Needs SUPABASE_SERVICE_ROLE_KEY in .env (Dashboard → Project Settings → API → service_role). Read locally, never printed.
// Run: node scripts/publish-pages.mjs   (or double-click 6-PUBLISH-PAGES.bat)
import { readFileSync, existsSync } from 'node:fs'

const env = Object.fromEntries((existsSync('.env') ? readFileSync('.env', 'utf8') : '').split(/\r?\n/).filter((l) => l.includes('=') && !l.startsWith('#')).map((l) => { const i = l.indexOf('='); return [l.slice(0, i).trim(), l.slice(i + 1).trim().replace(/^["']|["']$/g, '')] }))
const URL_ = env.EXPO_PUBLIC_SUPABASE_URL
const KEY = env.SUPABASE_SERVICE_ROLE_KEY
if (!URL_) { console.log('EXPO_PUBLIC_SUPABASE_URL missing in .env'); process.exit(1) }
if (!KEY) {
  console.log('SUPABASE_SERVICE_ROLE_KEY is missing in .env.')
  console.log('Open Supabase Dashboard → Project Settings → API Keys → copy the "service_role" secret key,')
  console.log('add a line  SUPABASE_SERVICE_ROLE_KEY=<key>  to .env (this file is git-ignored), then run this again.')
  process.exit(1)
}
const FILES = [['docs/index.html', 'index.html'], ['docs/privacy.html', 'privacy.html'], ['docs/live/index.html', 'live/index.html']]
let ok = 0
for (const [src, dest] of FILES) {
  const body = readFileSync(src)
  const r = await fetch(`${URL_}/storage/v1/object/site/${dest}`, {
    method: 'POST',
    headers: { apikey: KEY, Authorization: `Bearer ${KEY}`, 'Content-Type': 'text/html; charset=utf-8', 'x-upsert': 'true', 'cache-control': '300' },
    body,
  })
  const txt = await r.text()
  console.log(`${r.ok ? 'OK  ' : 'FAIL'} ${dest} → ${r.status} ${r.ok ? '' : txt.slice(0, 200)}`)
  if (r.ok) ok++
}
if (ok === FILES.length) {
  console.log('\nPublished. Links:')
  console.log(`  Family live page : ${URL_}/storage/v1/object/public/site/live/index.html?t=<token>`)
  console.log(`  Privacy policy   : ${URL_}/storage/v1/object/public/site/privacy.html`)
  console.log(`  Landing          : ${URL_}/storage/v1/object/public/site/index.html`)
} else process.exit(1)
