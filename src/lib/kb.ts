// Offline "Ask HerSafety": finds the closest question in the built-in knowledge base
// (generated with Adaption — see src/data/kb.json) and flags danger words in 6 languages.
export interface KbRow { q: string; a: string; lang?: string }

const STOP = new Set(['the', 'a', 'an', 'is', 'are', 'i', 'my', 'me', 'to', 'of', 'and', 'or', 'in', 'on', 'for', 'it', 'do', 'what', 'how', 'why', 'can', 'should', 'with', 'at', 'be', 'am', 'have', 'has', 'this', 'that', 'during', 'get', 'when', 'does', 'if', 'so', 'very', 'about'])

export function tokens(s: string): string[] {
  return s
    .toLowerCase()
    .normalize('NFC')
    .split(/[^\p{L}\p{M}\p{N}]+/u)
    .filter((w) => w.length > 1 && !STOP.has(w))
}

/** Score = shared words weighted toward the user's words, with a small bonus for prefix matches (cramp/cramps). */
export function score(query: string, candidate: string): number {
  const q = tokens(query)
  const c = new Set(tokens(candidate))
  if (!q.length || !c.size) return 0
  let hit = 0
  for (const w of q) {
    if (c.has(w)) hit += 1
    else if (w.length >= 4 && [...c].some((x) => x.length >= 4 && (x.startsWith(w.slice(0, 4)) || w.startsWith(x.slice(0, 4))))) hit += 0.6
  }
  return hit / q.length
}

export function bestAnswer(query: string, rows: KbRow[], min = 0.34): KbRow | null {
  let best: KbRow | null = null
  let bestScore = 0
  for (const r of rows) {
    const s = score(query, r.q)
    if (s > bestScore) { bestScore = s; best = r }
  }
  return bestScore >= min ? best : null
}

// Words that suggest she may be in danger right now (en, hi, mr, ta, bn, te + Hinglish).
const DANGER = [
  'following me', 'followed', 'unsafe', 'attack', 'rape', 'beating', 'beat me', 'hit me', 'kidnap', 'threat', 'danger', 'help me', 'scared', 'stalk', 'drunk driver', 'wrong route',
  'peecha', 'pichha', 'bachao', 'dar lag', 'maar',
  'पीछा', 'बचाओ', 'खतरा', 'मार', 'डर',
  'पाठलाग', 'वाचवा', 'धोका', 'भीती',
  'பின்தொடர்', 'காப்பாற்று', 'ஆபத்து', 'பயம்',
  'অনুসরণ', 'বাঁচাও', 'বিপদ', 'ভয়',
  'వెంబడి', 'కాపాడండి', 'ప్రమాదం', 'భయం',
]
export function looksUrgent(text: string): boolean {
  const t = text.toLowerCase()
  return DANGER.some((d) => t.includes(d))
}

const DOCTOR = ['bleeding a lot', 'soak', 'faint', 'fever', 'pregnant and bleeding', 'severe pain', 'unbearable', 'blood clots', 'missed period', 'no period']
export function looksSeeDoctor(text: string): boolean {
  const t = text.toLowerCase()
  return DOCTOR.some((d) => t.includes(d))
}
