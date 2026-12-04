import { describe, it, expect } from 'vitest'
import fc from 'fast-check'
import { bestAnswer, score, tokens, looksUrgent } from './kb'

const rows = [
  { q: 'How can I reduce period cramps at home?', a: 'cramps' },
  { q: 'Someone is following me on the street, what should I do?', a: 'follow' },
  { q: 'माझी पाळी उशिरा का येते?', a: 'late-mr' },
]

describe('offline knowledge base', () => {
  it('finds the right answer for close wording', () => {
    expect(bestAnswer('my cramps are so bad, what to do at home', rows)?.a).toBe('cramps')
    expect(bestAnswer('a man is following me', rows)?.a).toBe('follow')
    expect(bestAnswer('पाळी उशिरा येते', rows)?.a).toBe('late-mr')
  })
  it('returns nothing for unrelated questions', () => {
    expect(bestAnswer('best cricket bat price', rows)).toBeNull()
  })
  it('score is always between 0 and 1', () => {
    fc.assert(fc.property(fc.string(), fc.string(), (a, b) => { const s = score(a, b); return s >= 0 && s <= 1 }))
  })
  it('a question always matches itself best', () => {
    for (const r of rows) expect(bestAnswer(r.q, rows)?.a).toBe(r.a)
  })
  it('tokenises Indic scripts', () => {
    expect(tokens('मदत हवी आहे')).toEqual(['मदत', 'हवी', 'आहे'])
  })
  it('spots danger in several languages', () => {
    for (const s of ['Someone is following me', 'कोई पीछा कर रहा है', 'कोणीतरी पाठलाग करत आहे', 'bachao koi peecha kar raha']) expect(looksUrgent(s)).toBe(true)
    expect(looksUrgent('how to use a menstrual cup')).toBe(false)
  })
})
