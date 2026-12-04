// Downloads the HerSafety Q&A dataset generated with Adaption and turns it into the app's offline knowledge base.
// Reads ADAPTION_API_KEY from the .env file (never committed, never bundled into the app).
// Run: node scripts/pull-adaption-kb.mjs      (or double-click 3-PULL-ADAPTION-AI.bat)
import { readFileSync, writeFileSync, existsSync } from 'node:fs'

const DATASET_ID = 'ee0e0119-0404-4fe8-81a9-4dd58b05dc2f'
const API = 'https://api.prod.adaptionlabs.ai/api/v1'

function readKey() {
  if (process.env.ADAPTION_API_KEY) return process.env.ADAPTION_API_KEY.trim()
  if (!existsSync('.env')) return ''
  const line = readFileSync('.env', 'utf8').split(/\r?\n/).find((l) => l.startsWith('ADAPTION_API_KEY='))
  return line ? line.slice('ADAPTION_API_KEY='.length).trim().replace(/^["']|["']$/g, '') : ''
}

const key = readKey()
if (!key) {
  console.log('\nNo Adaption key found.\nOpen the file ".env" in this folder (Notepad is fine) and add a line:\n  ADAPTION_API_KEY=your-key-here\nThen run this again. The key stays on your computer.\n')
  process.exit(1)
}
const auth = { Authorization: `Bearer ${key}` }

const status = await fetch(`${API}/datasets/${DATASET_ID}`, { headers: auth }).then((r) => r.json()).catch(() => ({}))
console.log(`Dataset status: ${status.status ?? 'unknown'} (${status.row_count ?? '?'} rows)`)
if (status.status && status.status !== 'succeeded') {
  console.log('Adaption is still generating — try again in a few minutes.')
  process.exit(1)
}

// --- parsers -------------------------------------------------------------
function parseCsv(text) {
  const rows = []; let row = []; let cell = ''; let q = false
  for (let i = 0; i < text.length; i++) {
    const ch = text[i]
    if (q) {
      if (ch === '"' && text[i + 1] === '"') { cell += '"'; i++ }
      else if (ch === '"') q = false
      else cell += ch
    } else if (ch === '"') q = true
    else if (ch === ',') { row.push(cell); cell = '' }
    else if (ch === '\n' || ch === '\r') { if (ch === '\r' && text[i + 1] === '\n') i++; row.push(cell); rows.push(row); row = []; cell = '' }
    else cell += ch
  }
  if (cell || row.length) { row.push(cell); rows.push(row) }
  const [head, ...body] = rows
  return body.filter((r) => r.length > 1).map((r) => Object.fromEntries(head.map((h, i) => [h, r[i] ?? ''])))
}
function parse(format, text) {
  if (format === 'jsonl') return text.split(/\r?\n/).filter((l) => l.trim()).map((l) => { try { return JSON.parse(l) } catch { return null } }).filter(Boolean)
  if (format === 'json') { const d = JSON.parse(text); return Array.isArray(d) ? d : d.rows ?? d.data ?? [] }
  return parseCsv(text)
}

// --- download with retries + format fallback -------------------------------
let objects = null
for (const format of ['jsonl', 'json', 'csv']) {
  for (let attempt = 1; attempt <= 3 && !objects; attempt++) {
    try {
      const res = await fetch(`${API}/datasets/${DATASET_ID}/download?fileFormat=${format}`, { headers: auth })
      if (!res.ok) { console.log(`  ${format}: HTTP ${res.status} (try ${attempt}/3)`); await new Promise((r) => setTimeout(r, 2000 * attempt)); continue }
      const list = parse(format, await res.text())
      if (list.length) { objects = list; console.log(`  Downloaded ${list.length} rows as ${format}.`) }
    } catch (e) {
      console.log(`  ${format}: ${e.message} (try ${attempt}/3)`)
    }
  }
  if (objects) break
}
if (!objects) { console.log('\nAdaption could not send the file right now. The app still works with its built-in answers — try again later.'); process.exit(1) }

// --- keep clean Q&A pairs ---------------------------------------------------
const pick = (o, names) => { for (const n of names) if (typeof o[n] === 'string' && o[n].trim()) return o[n].trim(); return '' }
const seen = new Set()
const rows = []
for (const o of objects) {
  const q = pick(o, ['enhanced_prompt', 'invented_prompt', 'input_prompt', 'original_prompt', 'prompt'])
  const a = pick(o, ['enhanced_completion', 'invent_completion', 'input_completion', 'original_completion', 'completion'])
  if (!q || !a || a.length > 1500 || q.length > 600) continue
  const k = q.toLowerCase().slice(0, 80)
  if (seen.has(k)) continue
  seen.add(k)
  rows.push({ q, a, lang: pick(o, ['target_language_code', 'input_language', 'original_prompt_language']) || undefined })
}

writeFileSync('src/data/kb.json', JSON.stringify(rows, null, 1))
const langs = rows.reduce((m, r) => ((m[r.lang ?? '?'] = (m[r.lang ?? '?'] ?? 0) + 1), m), {})
console.log(`\nSaved ${rows.length} Adaption answers to src/data/kb.json`, langs)
console.log('Reload the app to use them.')
