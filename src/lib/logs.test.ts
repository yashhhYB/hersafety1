import { describe, it, expect, vi } from 'vitest'
import fc from 'fast-check'
vi.mock('@react-native-async-storage/async-storage', () => ({ default: {} }))
const { periodStarts, averageCycle, dayKind, monthGrid, insightFlags, iso } = await import('./logs')

const day = (flow: 'none' | 'light' | 'medium' | 'heavy' = 'medium') => ({ flow, cramps: 1 as const, symptoms: [] })

describe('cycle logs', () => {
  it('finds period starts and the average cycle', () => {
    const logs = { '2026-09-01': day(), '2026-09-02': day(), '2026-09-29': day(), '2026-09-30': day(), '2026-10-27': day() }
    expect(periodStarts(logs)).toEqual(['2026-09-01', '2026-09-29', '2026-10-27'])
    expect(averageCycle(logs)).toBe(28)
  })
  it('every period start is a bleeding day with no bleeding the day before', () => {
    fc.assert(fc.property(fc.uniqueArray(fc.integer({ min: 20000, max: 20400 }), { maxLength: 60 }), (ds) => {
      const logs = Object.fromEntries(ds.map((d) => [iso(d), day()]))
      return periodStarts(logs).every((s) => logs[s] && !logs[iso(Math.floor(Date.parse(s) / 86_400_000) - 1)])
    }))
  })
  it('a logged period day always shows as period on the calendar', () => {
    fc.assert(fc.property(fc.integer({ min: 20000, max: 21000 }), fc.integer({ min: 21, max: 45 }), (d, len) => {
      const date = iso(d)
      return dayKind(date, { lastPeriodStart: '2026-01-01', cycleLength: len, periodLength: 5 }, { [date]: day('light') }) === 'period'
    }))
  })
  it('month grid has whole weeks and every date of the month once', () => {
    fc.assert(fc.property(fc.integer({ min: 2020, max: 2035 }), fc.integer({ min: 0, max: 11 }), (y, m) => {
      const g = monthGrid(y, m)
      const dates = g.filter(Boolean)
      return g.length % 7 === 0 && dates.length === new Date(Date.UTC(y, m + 1, 0)).getUTCDate()
    }))
  })
  it('flags long cycles for a doctor visit', () => {
    const logs = { '2026-01-01': day(), '2026-02-15': day(), '2026-04-01': day() }
    expect(insightFlags(logs)).toContain('long_cycle')
  })
})

describe('predictions learn from logs', async () => {
  const { effectiveSettings } = await import('./logs')
  const base = { lastPeriodStart: '2026-09-01', cycleLength: 28, periodLength: 5 }
  it('uses the latest logged start, real average cycle and real period length', () => {
    const logs = Object.fromEntries(['2026-09-01', '2026-09-02', '2026-09-03', '2026-10-03', '2026-10-04', '2026-10-05', '2026-11-04', '2026-11-05', '2026-11-06'].map((d) => [d, day()]))
    const e = effectiveSettings(base, logs)
    expect(e.lastPeriodStart).toBe('2026-11-04')
    expect(e.cycleLength).toBe(32)
    expect(e.periodLength).toBe(3)
    expect(e.learned).toBe(true)
  })
  it('with no logs it keeps what she typed', () => {
    expect(effectiveSettings(base, {})).toEqual({ ...base, learned: false })
  })
  it('never moves the last start backwards and keeps lengths in a safe range (property)', () => {
    fc.assert(fc.property(fc.uniqueArray(fc.integer({ min: 20300, max: 20800 }), { maxLength: 40 }), (ds) => {
      const logs = Object.fromEntries(ds.map((d) => [iso(d), day()]))
      const e = effectiveSettings(base, logs)
      return e.lastPeriodStart >= base.lastPeriodStart && e.cycleLength >= 21 && e.cycleLength <= 45 && e.periodLength >= 2 && e.periodLength <= 10
    }))
  })
})
