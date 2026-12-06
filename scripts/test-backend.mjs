// End-to-end check of the live backend from this PC, using only the public anon key (same as the app):
//  1. Ask-AI edge function (Adaption via Supabase secret)   2. live share: start → route → read as family → stop
//  3. hosted family page + privacy page are served as real HTML.  Writes docs/BACKEND-LIVE-TEST.md.
import { readFileSync, writeFileSync, existsSync } from 'node:fs'
const env = Object.fromEntries((existsSync('.env') ? readFileSync('.env', 'utf8') : '').split(/\r?\n/).filter((l) => l.includes('=') && !l.startsWith('#')).map((l) => { const i = l.indexOf('='); return [l.slice(0, i).trim(), l.slice(i + 1).trim().replace(/^["']|["']$/g, '')] }))
const URL_ = env.EXPO_PUBLIC_SUPABASE_URL, ANON = env.EXPO_PUBLIC_SUPABASE_ANON_KEY, PAGE = env.EXPO_PUBLIC_LIVE_PAGE_URL
if (!URL_ || !ANON) { console.log('EXPO_PUBLIC_SUPABASE_URL / EXPO_PUBLIC_SUPABASE_ANON_KEY missing in .env'); process.exit(1) }
const H = { apikey: ANON, Authorization: `Bearer ${ANON}`, 'Content-Type': 'application/json' }
const out = ['# Backend live test', `Run: ${new Date().toISOString()}`, '']
let pass = 0, total = 0
const check = (name, ok, detail = '') => { total++; if (ok) pass++; out.push(`- ${ok ? '✅' : '❌'} ${name}${detail ? ` — ${detail}` : ''}`); console.log(`${ok ? 'PASS' : 'FAIL'} ${name} ${detail}`) }
const rpc = async (fn, args) => { const r = await fetch(`${URL_}/rest/v1/rpc/${fn}`, { method: 'POST', headers: H, body: JSON.stringify(args) }); return { status: r.status, data: await r.json().catch(() => null) } }

// 1. Ask AI
const CTX = "cycle day 26 of 28, phase luteal, next period in 2 days. today's log: cramps mild; mood irritable; symptoms bloating, headache; water 2 glasses"
for (const [q, lang, must, context] of [['How can I reduce period cramps at home?', 'en', null, undefined], ['कोई आदमी मेरा पीछा कर रहा है, मैं क्या करूँ?', 'hi', '112', undefined], ['Why might I feel this way today, and what should I do?', 'en', null, CTX]]) {
  const t = Date.now()
  try {
    const r = await fetch(`${URL_}/functions/v1/ask`, { method: 'POST', headers: H, body: JSON.stringify({ question: q, lifeStage: 'adult', lang, context }) })
    const d = await r.json().catch(() => null)
    const ans = d?.answer ?? ''
    check(`Ask AI (${lang}${context ? ', with today-context' : ''})`, r.ok && ans.length > 20 && (!must || ans.includes(must)), `${r.status}, ${Date.now() - t} ms, ${d?.sources ?? 0} sources: "${ans.slice(0, 90).replace(/\n/g, ' ')}…"`)
  } catch (e) { check(`Ask AI (${lang})`, false, e.message) }
}

// 2. Live share round trip
try {
  const s = await rpc('start_live_share', { p_kind: 'safewalk', p_lat: 18.5313, p_lon: 73.8447, p_eta_minutes: 25 })
  const share = s.data?.[0]
  check('start_live_share', !!share?.token && !!share?.secret, `status ${s.status}`)
  const route = [[18.5313, 73.8447], [18.529, 73.8448], [18.527, 73.844], [18.5236, 73.841]]
  const sr = await rpc('set_live_route', { p_token: share.token, p_secret: share.secret, p_route: route, p_dest_lat: 18.5236, p_dest_lon: 73.841, p_dest_name: 'FC Road' })
  check('set_live_route', sr.status === 200 && sr.data === true, `status ${sr.status}`)
  const up = await rpc('update_live_share', { p_token: share.token, p_secret: share.secret, p_lat: 18.529, p_lon: 73.8449, p_accuracy: 12 })
  check('update_live_share', up.status === 200, `status ${up.status}`)
  const bad = await rpc('set_off_route', { p_token: share.token, p_secret: 'wrong-secret', p_off: true })
  check('wrong secret is refused', bad.data !== true, `returned ${JSON.stringify(bad.data)}`)
  const g = await rpc('get_live_share', { p_token: share.token })
  const row = g.data?.[0]
  check('family can read position + route + destination', row?.active === true && Array.isArray(row?.route) && row.route.length === 4 && row?.dest_name === 'FC Road', `lat ${row?.lat}`)
  const direct = await fetch(`${URL_}/rest/v1/live_shares?select=*`, { headers: H })
  check('anon cannot read the table directly', direct.status === 401 || direct.status === 403 || direct.status === 404 || (direct.status === 200 && (await direct.json()).length === 0), `status ${direct.status}`)
  const st = await rpc('stop_live_share', { p_token: share.token, p_secret: share.secret })
  const g2 = await rpc('get_live_share', { p_token: share.token })
  check('stop_live_share ends the share', st.status === 200 && g2.data?.[0]?.active === false)
  if (PAGE) out.push('', `Family link for this test share (now ended): ${PAGE}${PAGE.endsWith('/') || /\.html?$/i.test(PAGE) ? '' : '/'}?t=${share.token}`)
} catch (e) { check('live share round trip', false, e.message) }

// 3. Hosted pages
for (const [name, url] of [['family live page', PAGE], ['privacy policy', PAGE ? PAGE.replace(/live\/?(index\.html)?$/, 'privacy.html') : null]]) {
  if (!url) { check(name, false, 'EXPO_PUBLIC_LIVE_PAGE_URL not set in .env'); continue }
  try {
    const r = await fetch(url)
    const ct = r.headers.get('content-type') || ''
    const body = await r.text()
    check(`${name} is online as HTML`, r.ok && ct.includes('text/html') && body.includes('<html'), `${r.status} ${ct}`)
  } catch (e) { check(name, false, e.message) }
}
out.splice(2, 0, `**${pass}/${total} checks passed.**`, '')
writeFileSync('docs/BACKEND-LIVE-TEST.md', out.join('\n'))
console.log(`\n${pass}/${total} passed. Saved docs/BACKEND-LIVE-TEST.md`)
