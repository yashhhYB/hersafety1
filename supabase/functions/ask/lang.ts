// Which language to answer in. Script decides first; for Devanagari, common Marathi words separate
// Marathi from Hindi; Latin text with Hinglish words gets Hinglish. The app's UI language is a tie-breaker.
export type AnswerLang = 'English' | 'Hindi' | 'Marathi' | 'Tamil' | 'Bengali' | 'Telugu' | 'Hinglish (Hindi in English letters)'

// Whole-word Marathi markers (Devanagari has no \b in JS regex, so we check the neighbours ourselves).
// Avoid stems that also start Hindi words (e.g. करू → करूँ, होत → होता).
const MR = /(^|[\s,.?!।])(आहे|आहेत|नाही|काय|माझी|माझा|माझे|मला|तुम्ही|झाली|कोणीतरी|पाठलाग|पाळी|वाटते|करावे|करू\s?का)(?=$|[\s,.?!।])/
const HINGLISH = /\b(kya|kaise|mujhe|mera|meri|hai|nahi|karu|kar|raha|rahi|bachao|peecha|pichha|dard|period me|madad)\b/i
const UI: Record<string, AnswerLang> = { en: 'English', hi: 'Hindi', mr: 'Marathi', ta: 'Tamil', bn: 'Bengali', te: 'Telugu' }

export function detectLanguage(text: string, uiLang?: string): AnswerLang {
  const count = (re: RegExp) => (text.match(re) ?? []).length
  const scores: [AnswerLang, number][] = [
    ['Tamil', count(/[஀-௿]/g)],
    ['Bengali', count(/[ঀ-৿]/g)],
    ['Telugu', count(/[ఀ-౿]/g)],
    ['Hindi', count(/[ऀ-ॿ]/g)],
  ]
  const [best, n] = scores.sort((a, b) => b[1] - a[1])[0]
  if (n > 0) {
    if (best === 'Hindi') return MR.test(text) ? 'Marathi' : 'Hindi'
    return best
  }
  if (HINGLISH.test(text)) return 'Hinglish (Hindi in English letters)'
  return /[a-z]/i.test(text) ? 'English' : UI[uiLang ?? 'en'] ?? 'English'
}

/** Model answers sometimes contain Markdown; the app shows plain text. */
export function plainText(s: string): string {
  return s
    .replace(/\s*\[S\d+\]/g, '')
    .replace(/\*\*(.+?)\*\*/g, '$1')
    .replace(/__(.+?)__/g, '$1')
    .replace(/^#{1,6}\s+/gm, '')
    .replace(/^\s*[-*]\s+/gm, '• ')
    .replace(/\n{3,}/g, '\n\n')
    .trim()
}
