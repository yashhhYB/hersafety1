import { describe, it, expect } from 'vitest'
import fc from 'fast-check'
import { periodReminderDate } from './reminders'

describe('period reminder', () => {
  it('is always in the future and within one cycle', () => {
    fc.assert(fc.property(
      fc.integer({ min: 0, max: 400 }), fc.integer({ min: 21, max: 45 }), fc.integer({ min: 0, max: 200 }),
      (daysAgo, len, offset) => {
        const now = new Date(Date.UTC(2026, 11, 3, 12) + offset * 86_400_000)
        const last = new Date(now.getTime() - daysAgo * 86_400_000).toISOString().slice(0, 10)
        const d = periodReminderDate({ lastPeriodStart: last, cycleLength: len, periodLength: 5 }, now)
        return d !== null && d.getTime() > now.getTime() && d.getTime() - now.getTime() <= (len + 1) * 86_400_000
      },
    ))
  })
  it('example: 28-day cycle started 20 days ago → reminder in ~6 days', () => {
    const now = new Date('2026-12-21T12:00:00')
    const d = periodReminderDate({ lastPeriodStart: '2026-12-01', cycleLength: 28, periodLength: 5 }, now)!
    expect(d.toDateString()).toBe(new Date('2026-12-27T09:00:00').toDateString())
  })
})
