import { describe, it, expect, vi } from 'vitest'
import fc from 'fast-check'
import { walkState, secondsLeft, formatMmSs } from './safewalk'
vi.mock('@react-native-async-storage/async-storage', () => ({ default: {} }))
const { DICTS, translate } = await import('./i18n')

describe('SafeWalk timing', () => {
  it('state only moves forward: walking → checkin → alert as time passes', () => {
    const order = { walking: 0, checkin: 1, alert: 2 } as const
    fc.assert(fc.property(fc.integer({ min: 0, max: 1e9 }), fc.integer({ min: 0, max: 1e6 }), fc.integer({ min: 0, max: 1e6 }), (deadline, a, b) => {
      const t1 = deadline - 500_000 + Math.min(a, b)
      const t2 = deadline - 500_000 + Math.max(a, b)
      return order[walkState(t1, deadline)] <= order[walkState(t2, deadline)]
    }))
  })
  it('never alerts before the deadline', () => {
    fc.assert(fc.property(fc.integer({ min: 1, max: 1e9 }), fc.integer({ min: 1, max: 1e9 }), (deadline, before) => walkState(deadline - before, deadline) === 'walking'))
  })
  it('seconds left is never negative', () => {
    fc.assert(fc.property(fc.integer(), fc.integer(), (now, until) => secondsLeft(now, until) >= 0))
  })
  it('formats mm:ss', () => {
    expect(formatMmSs(605)).toBe('10:05')
    expect(formatMmSs(-3)).toBe('00:00')
  })
})

describe('translations', () => {
  it('every language has every English key, and none are empty', () => {
    const keys = Object.keys(DICTS.en)
    for (const [lang, dict] of Object.entries(DICTS)) {
      for (const k of keys) expect((dict as Record<string, string>)[k], `${lang}.${k}`).toBeTruthy()
    }
  })
  it('placeholders survive in every language', () => {
    for (const lang of Object.keys(DICTS) as (keyof typeof DICTS)[]) {
      expect(translate(lang, 'period_in', { n: 7 })).toContain('7')
      expect(translate(lang, 'days_ago', { n: 3 })).toContain('3')
    }
  })
})
