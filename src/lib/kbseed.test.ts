import { describe, it, expect, vi } from 'vitest'
vi.mock('@/data/kb.json', () => ({ default: [] }))
import { bestAnswer, looksUrgent } from './kb'
import { KB_SEED } from '../data/kb-seed'

describe('built-in guide answers real questions in several languages', () => {
  const cases: [string, RegExp][] = [
    ['my period cramps are really bad', /hot water bag/i],
    ['someone following me what to do', /112/],
    ['पीरियड में दर्द बहुत है', /गर्म पानी/],
    ['पाळी उशिरा येते आहे', /ताण/],
    ['period me dard ho raha hai', /garam paani/i],
    ['blackmail with my photos', /1930/],
  ]
  for (const [q, re] of cases) it(q, () => expect(bestAnswer(q, KB_SEED)?.a ?? '').toMatch(re))
  it('every built-in answer that mentions danger also mentions 112 or a helpline', () => {
    for (const r of KB_SEED) if (looksUrgent(r.q)) expect(r.a).toMatch(/112|181|1930/)
  })
})
