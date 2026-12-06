import { describe, expect, it } from 'vitest'
import fc from 'fast-check'
import { weeksFromDueDate, dueDateFromLmp, daysToDue, trimester, weeksSinceBirth, looksMaternity, postpartumTips, SAFETY_BY_TRIMESTER, DANGER_SIGNS } from './pregnancy'

describe('pregnancy helpers', () => {
  it('due date is 280 days after LMP', () => {
    expect(dueDateFromLmp('2026-01-01')).toBe('2026-10-08')
  })
  it('weeks from due date: on LMP day it is 0, 280 days later it is 40', () => {
    const lmp = new Date(2026, 0, 1)
    const due = dueDateFromLmp('2026-01-01')
    expect(weeksFromDueDate(due, lmp)).toBe(0)
    expect(weeksFromDueDate(due, new Date(2026, 9, 8))).toBe(40)
    expect(weeksFromDueDate(due, new Date(2026, 3, 2))).toBe(13) // 91 days → week 13
  })
  it('clamps weeks between 0 and 42 and handles bad input', () => {
    expect(weeksFromDueDate('nonsense')).toBe(0)
    expect(weeksFromDueDate('2020-01-01', new Date(2026, 0, 1))).toBe(42)
    expect(weeksFromDueDate('2030-01-01', new Date(2026, 0, 1))).toBe(0)
  })
  it('daysToDue counts calendar days', () => {
    expect(daysToDue('2026-12-25', new Date(2026, 11, 20))).toBe(5)
  })
  it('trimesters split at 13 and 28 weeks', () => {
    expect(trimester(0)).toBe(1); expect(trimester(12)).toBe(1)
    expect(trimester(13)).toBe(2); expect(trimester(27)).toBe(2)
    expect(trimester(28)).toBe(3); expect(trimester(40)).toBe(3)
  })
  it('weeks since birth', () => {
    expect(weeksSinceBirth('2026-11-01', new Date(2026, 11, 6))).toBe(5)
    expect(weeksSinceBirth('bad')).toBe(0)
  })
  it('maternity keyword filter catches common Indian hospital names', () => {
    for (const n of ['Sahyadri Maternity Home', 'Mahila Rugnalaya', 'Prasuti Gruha', "Women's Hospital", 'Nursing Home Kothrud']) expect(looksMaternity(n)).toBe(true)
    expect(looksMaternity('City Police Station')).toBe(false)
  })
  it('every trimester and postpartum stage has tips; danger signs have unique ids', () => {
    expect(SAFETY_BY_TRIMESTER[1].length).toBeGreaterThan(0)
    expect(SAFETY_BY_TRIMESTER[3].length).toBeGreaterThan(0)
    expect(postpartumTips(0).length).toBeGreaterThan(0)
    expect(postpartumTips(3).length).toBeGreaterThan(0)
    expect(postpartumTips(9).length).toBeGreaterThan(0)
    expect(new Set(DANGER_SIGNS.map((d) => d.id)).size).toBe(DANGER_SIGNS.length)
  })
  it('property: weeks never decrease as days pass', () => {
    fc.assert(fc.property(fc.integer({ min: 0, max: 320 }), fc.integer({ min: 0, max: 30 }), (d, extra) => {
      const base = new Date(2026, 0, 1)
      const due = dueDateFromLmp('2026-01-01')
      const a = weeksFromDueDate(due, new Date(base.getTime() + d * 86_400_000))
      const b = weeksFromDueDate(due, new Date(base.getTime() + (d + extra) * 86_400_000))
      return b >= a && a >= 0 && b <= 42
    }))
  })
})
