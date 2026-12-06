// Supabase Edge Function: "Ask HerSafety" → Adaption Responses API.
// The Adaption key is a Supabase secret (ADAPTION_API_KEY) — set it in the dashboard, never in code or chat.
// Adaption setup (all created with the Adaption connector):
// - Dataset  ee0e0119-…  : 500 India-specific period & safety Q&A rows (+ hi/mr/ta/bn/te), indexed for search
// - Stack    stack/hersafety-guide : qwen3.5-397b, agentic memory OFF, self-improvement OFF (nothing stored)
// Each question first goes to the stack with file_search over the dataset, so answers are grounded in
// checked content and cite their sources. If that fails, plain models answer (still with the same rules).
import { detectLanguage, plainText } from './lang.ts'
const DATASET_ID = Deno.env.get('ADAPTION_DATASET_ID') ?? 'ee0e0119-0404-4fe8-81a9-4dd58b05dc2f'
const STACK = Deno.env.get('ADAPTION_STACK') ?? 'stack/hersafety-guide'
const fileSearch = [{ type: 'file_search', dataset_ids: [DATASET_ID], search_mode: 'hybrid' }]
export const ATTEMPTS: { model: string; tools?: unknown[] }[] = [
  { model: STACK, tools: fileSearch },
  { model: 'qwen3.5-397b', tools: fileSearch },
  { model: 'gemma-4-31b-it' },
  { model: 'qwen3.5-397b' },
]
const ENDPOINT = 'https://api.prod.adaptionlabs.ai/api/v1/responses'

const INSTRUCTIONS = `You are HerSafety, a warm, private guide for women and girls in India on periods, life stages and personal safety.
Rules:
- Reply in the same language the user writes in (English, Hindi, Marathi, Tamil, Bengali, Telugu). Plain, kind, short (max 100 words). Plain text only: no Markdown, no ** or #.
- You are not a doctor. For heavy bleeding, fainting, severe pain, bleeding in pregnancy or fever, say to see a doctor today.
- If she may be in danger now, FIRST tell her to call 112, then 181 (Women Helpline). Never ask for her location or name.
- Always include the matching Indian helpline: online blackmail, morphed photos or cyber harassment → 1930 and cybercrime.gov.in; feeling very low → Tele-MANAS 14416; workplace harassment → SHe-Box; domestic violence → 181.
- Write every phone number with the digits 0-9 (112, not ११२), whatever the language.
- Never shame. Never give doses for prescription medicines.
- If a search tool is available, look up HerSafety's checked answers first and stay consistent with them. Always use Indian helplines.
Return JSON only: {"answer": string, "urgent": boolean, "seeDoctor": boolean}`

const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, apikey, content-type',
}

// Simple abuse guard: 10 questions per minute per visitor (per function instance).
const hits = new Map<string, { n: number; t: number }>()
export function limited(ip: string, now = Date.now()): boolean {
  const h = hits.get(ip)
  if (!h || now - h.t > 60_000) { hits.set(ip, { n: 1, t: now }); return false }
  h.n++
  return h.n > 10
}

export async function handler(req: Request): Promise<Response> {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors })
  const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { ...cors, 'Content-Type': 'application/json' } })
  if (req.method !== 'POST') return json({ error: 'POST only' }, 405)
  const ip = (req.headers.get('x-forwarded-for') ?? 'anon').split(',')[0].trim()
  if (limited(ip)) return json({ error: 'Too many questions — try again in a minute. If you are in danger, call 112.' }, 429)
  const key = Deno.env.get('ADAPTION_API_KEY')
  if (!key) return json({ error: 'AI not configured' }, 500)

  const body = await req.json().catch(() => ({}))
  const question = String(body.question ?? '').slice(0, 800)
  const lifeStage = String(body.lifeStage ?? '').slice(0, 40)
  // Optional anonymous "today" context from the app (cycle day/phase, today's log). Never identity or location.
  const context = String(body.context ?? '').slice(0, 600).replace(/[\r\n]+/g, ' ')
  const replyIn = detectLanguage(question, String(body.lang ?? '').slice(0, 5))
  if (!question.trim()) return json({ error: 'Empty question' }, 400)

  for (const attempt of ATTEMPTS) {
    try {
      const r = await fetch(ENDPOINT, {
        method: 'POST',
        headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: attempt.model,
          instructions: INSTRUCTIONS,
          input: `Life stage: ${lifeStage || 'not given'}\n${context ? `Today (from her own log, use it to personalise): ${context}\n` : ''}Answer ONLY in ${replyIn}.\nQuestion: ${question}`,
          store: false,
          ...(attempt.tools ? { tools: attempt.tools, tool_choice: 'auto', max_tool_calls: 1 } : {}),
        }),
      })
      if (!r.ok) continue
      const data = await r.json()
      const text: string = data.output_text ?? ''
      const m = text.match(/\{[\s\S]*\}/)
      let parsed: { answer?: unknown; urgent?: unknown; seeDoctor?: unknown }
      try { parsed = m ? JSON.parse(m[0]) : { answer: text } } catch { parsed = { answer: text.replace(/\[S\d+\]/g, '').trim() } }
      if (typeof parsed.answer !== 'string' || !parsed.answer) continue
      const answer = plainText(parsed.answer)
      return json({ answer, urgent: !!parsed.urgent, seeDoctor: !!parsed.seeDoctor, sources: countSources(data), model: attempt.model }) // nothing logged
    } catch { /* next attempt */ }
  }
  return json({ error: 'AI is busy. If you are in danger, call 112.' }, 502)
}

/** How many checked dataset rows grounded the answer (file_search results / citations). */
export function countSources(data: { output?: { type?: string; results?: unknown[]; content?: { annotations?: { type?: string }[] }[] }[] }): number {
  let n = 0
  for (const item of data.output ?? []) {
    if (item.type === 'file_search_call') n += item.results?.length ?? 0
  }
  if (n) return n
  for (const item of data.output ?? []) for (const c of item.content ?? []) n += (c.annotations ?? []).filter((a) => a.type === 'file_citation').length
  return n
}
