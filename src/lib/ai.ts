// Ask HerSafety:
// 1) If the Adaption edge function is set up (EXPO_PUBLIC_SUPABASE_URL + key), ask the live Adaption model.
// 2) Otherwise, or if offline, answer from the built-in knowledge base generated with Adaption (src/data/kb.json).
// Danger words always add the "Call 112" button, whichever path answers.
import { bestAnswer, looksSeeDoctor, looksUrgent, type KbRow } from './kb'
import { KB_SEED } from '@/data/kb-seed'
import KB_ADAPTION from '@/data/kb.json'

export interface AiAnswer { answer: string; urgent: boolean; seeDoctor: boolean; source: 'live' | 'offline'; sources?: number }

const URL = process.env.EXPO_PUBLIC_SUPABASE_URL
const ANON = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY
const ROWS: KbRow[] = [...KB_SEED, ...(KB_ADAPTION as KbRow[])]

const FALLBACK = 'I don’t have a ready answer for that yet. If it’s about your health, please check with a doctor. If you feel unsafe, call 112 or the Women Helpline 181.'

export function offlineAnswer(question: string): AiAnswer {
  const hit = bestAnswer(question, ROWS)
  return { answer: hit?.a ?? FALLBACK, urgent: looksUrgent(question), seeDoctor: looksSeeDoctor(question), source: 'offline' }
}

export const liveAiConfigured = () => Boolean(URL && ANON)

/**
 * Live Adaption answer (grounded in the HerSafety dataset). Gives up after 25 s so she is never left waiting;
 * the caller already shows the instant offline answer meanwhile.
 */
export async function askLive(question: string, opts: { lifeStage?: string; lang?: string; context?: string } = {}, timeoutMs = 25_000): Promise<AiAnswer | null> {
  if (!URL || !ANON) return null
  const ctl = new AbortController()
  const timer = setTimeout(() => ctl.abort(), timeoutMs)
  try {
    const r = await fetch(`${URL}/functions/v1/ask`, {
      method: 'POST',
      signal: ctl.signal,
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${ANON}`, apikey: ANON },
      // only the question, life stage and app language — never name, phone or location
      body: JSON.stringify({ question, lifeStage: opts.lifeStage, lang: opts.lang, context: opts.context?.slice(0, 600) }),
    })
    if (!r.ok) return null
    const d = await r.json()
    if (typeof d.answer !== 'string' || !d.answer) return null
    return { answer: d.answer, urgent: !!d.urgent || looksUrgent(question), seeDoctor: !!d.seeDoctor || looksSeeDoctor(question), source: 'live', sources: typeof d.sources === 'number' ? d.sources : 0 }
  } catch {
    return null // offline or too slow → keep the offline answer
  } finally {
    clearTimeout(timer)
  }
}

export async function askHerSafety(question: string, lifeStage?: string, lang?: string): Promise<AiAnswer> {
  return (await askLive(question, { lifeStage, lang })) ?? offlineAnswer(question)
}
