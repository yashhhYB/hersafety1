import { describe, expect, it } from 'vitest'
import { ROUTINES, suggest, byId } from './relief'

describe('relief routines', () => {
  it('every routine is complete and ids are unique', () => {
    expect(new Set(ROUTINES.map((r) => r.id)).size).toBe(ROUTINES.length)
    for (const r of ROUTINES) {
      expect(r.steps.length).toBeGreaterThanOrEqual(3)
      expect(r.why.length).toBeGreaterThan(40)
      expect(r.minutes).toBeGreaterThan(0)
      expect(r.tag.length).toBeGreaterThan(0)
    }
  })
  it('timed steps roughly add up to the stated minutes (±60%)', () => {
    for (const r of ROUTINES) {
      const secs = r.steps.reduce((a, s) => a + (s.seconds ?? 0), 0)
      if (secs) expect(secs).toBeGreaterThanOrEqual(r.minutes * 60 * 0.4)
      if (secs) expect(secs).toBeLessThanOrEqual(r.minutes * 60 * 1.6)
    }
  })
  it('suggests cramp routines first when cramps are logged', () => {
    const s = suggest({ cramps: 2, phase: 'period' })
    expect(s[0].tag).toContain('cramps')
    expect(s.length).toBeLessThanOrEqual(4)
  })
  it('matches mood and symptoms', () => {
    expect(suggest({ mood: 'anxious' })[0].tag).toContain('anxious')
    expect(suggest({ symptoms: ['headache'] })[0].tag).toContain('headache')
    expect(suggest({ symptoms: ['bloating'] })[0].tag).toContain('bloating')
  })
  it('falls back to phase workout, then to movement + breathing with no data', () => {
    expect(suggest({ phase: 'luteal' }).some((r) => r.phase?.includes('luteal'))).toBe(true)
    const none = suggest({})
    expect(none.length).toBeGreaterThan(0)
  })
  it('late evening adds a sleep routine', () => {
    expect(suggest({ hour: 22 }).some((r) => r.tag.includes('sleep'))).toBe(true)
  })
  it('byId', () => { expect(byId('box-breath')?.title).toMatch(/Box/); expect(byId('nope')).toBeUndefined() })
})
