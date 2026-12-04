// Cycle maths — pure functions, stored only on the device (Dexie/IndexedDB). Never sent to a server.

export type Phase = 'period' | 'follicular' | 'ovulation' | 'luteal'

export interface CycleSettings { lastPeriodStart: string; cycleLength: number; periodLength: number }

const DAY = 86_400_000
const toDay = (iso: string) => Math.floor(Date.parse(iso + 'T00:00:00Z') / DAY)

/** Day of cycle, 1-based, always within 1..cycleLength. */
export function cycleDay(s: CycleSettings, todayIso: string): number {
  const diff = toDay(todayIso) - toDay(s.lastPeriodStart)
  const len = clampLength(s.cycleLength)
  return (((diff % len) + len) % len) + 1
}

export function clampLength(n: number): number {
  return Math.min(45, Math.max(21, Math.round(n)))
}

export function phaseFor(s: CycleSettings, todayIso: string): Phase {
  const day = cycleDay(s, todayIso)
  const len = clampLength(s.cycleLength)
  const ovulationDay = len - 14
  if (day <= Math.min(s.periodLength, len)) return 'period'
  if (Math.abs(day - ovulationDay) <= 1) return 'ovulation'
  if (day < ovulationDay) return 'follicular'
  return 'luteal'
}

export function daysUntilNextPeriod(s: CycleSettings, todayIso: string): number {
  const len = clampLength(s.cycleLength)
  return (len - cycleDay(s, todayIso) + 1) % len
}
