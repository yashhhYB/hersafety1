// Daily logs + calendar + insights. Stored only on the phone.
import AsyncStorage from '@react-native-async-storage/async-storage'
import { clampLength, type CycleSettings } from './cycle'

export type Flow = 'none' | 'light' | 'medium' | 'heavy'
export type Mood = 'happy' | 'calm' | 'sad' | 'irritable' | 'anxious'
export interface DayLog { flow: Flow; cramps: 0 | 1 | 2 | 3; mood?: Mood; symptoms: string[]; water?: number }
export type Logs = Record<string, DayLog> // key: YYYY-MM-DD

const KEY = 'hs.logs'
export async function getLogs(): Promise<Logs> {
  const raw = await AsyncStorage.getItem(KEY)
  return raw ? (JSON.parse(raw) as Logs) : {}
}
export async function saveLog(date: string, log: DayLog) {
  const all = await getLogs()
  all[date] = log
  await AsyncStorage.setItem(KEY, JSON.stringify(all))
  return all
}

const DAY = 86_400_000
const dnum = (iso: string) => Math.floor(Date.parse(iso + 'T00:00:00Z') / DAY)
export const iso = (n: number) => new Date(n * DAY).toISOString().slice(0, 10)

/** Start dates of each period: a bleeding day whose previous day was not a bleeding day. */
export function periodStarts(logs: Logs): string[] {
  const bleed = Object.keys(logs).filter((d) => logs[d].flow !== 'none').map(dnum).sort((a, b) => a - b)
  const set = new Set(bleed)
  return bleed.filter((d) => !set.has(d - 1)).map(iso)
}

/** Average gap between period starts (only realistic gaps 15–60 days), or null. */
export function averageCycle(logs: Logs): number | null {
  const s = periodStarts(logs).map(dnum)
  const gaps: number[] = []
  for (let i = 1; i < s.length; i++) { const g = s[i] - s[i - 1]; if (g >= 15 && g <= 60) gaps.push(g) }
  return gaps.length ? Math.round(gaps.reduce((a, b) => a + b, 0) / gaps.length) : null
}

export type DayKind = 'period' | 'predicted' | 'fertile' | 'ovulation' | null

/** What to colour a calendar day: logged period > predicted period > ovulation > fertile window. */
export function dayKind(date: string, s: CycleSettings, logs: Logs): DayKind {
  if (logs[date] && logs[date].flow !== 'none') return 'period'
  const len = clampLength(s.cycleLength)
  const diff = dnum(date) - dnum(s.lastPeriodStart)
  const day = (((diff % len) + len) % len) + 1
  const ovu = len - 14
  if (diff >= 0 && day <= s.periodLength) return 'predicted'
  if (day === ovu) return 'ovulation'
  if (day >= ovu - 4 && day <= ovu + 1) return 'fertile'
  return null
}

/** Flags worth showing a doctor — never a diagnosis. */
export function insightFlags(logs: Logs): ('long_cycle' | 'short_cycle' | 'heavy_often' | 'severe_cramps')[] {
  const out: ('long_cycle' | 'short_cycle' | 'heavy_often' | 'severe_cramps')[] = []
  const avg = averageCycle(logs)
  if (avg != null && avg > 35) out.push('long_cycle')
  if (avg != null && avg < 21) out.push('short_cycle')
  const days = Object.values(logs)
  if (days.filter((d) => d.flow === 'heavy').length >= 4) out.push('heavy_often')
  if (days.filter((d) => d.cramps === 3).length >= 3) out.push('severe_cramps')
  return out
}

export function monthGrid(year: number, month: number): (string | null)[] {
  const first = new Date(Date.UTC(year, month, 1))
  const lead = (first.getUTCDay() + 6) % 7 // Monday first
  const days = new Date(Date.UTC(year, month + 1, 0)).getUTCDate()
  const cells: (string | null)[] = Array.from({ length: lead }, () => null)
  for (let d = 1; d <= days; d++) cells.push(new Date(Date.UTC(year, month, d)).toISOString().slice(0, 10))
  while (cells.length % 7) cells.push(null)
  return cells
}

/**
 * Predictions that learn: once she has logged periods, use her latest logged start and her real
 * average cycle (when she has at least 2 cycles) instead of the numbers typed during onboarding.
 */
export function effectiveSettings(s: CycleSettings, logs: Logs): CycleSettings & { learned: boolean } {
  const starts = periodStarts(logs)
  const latest = starts[starts.length - 1]
  const avg = averageCycle(logs)
  const lastPeriodStart = latest && latest > s.lastPeriodStart ? latest : s.lastPeriodStart
  const cycleLength = avg ? clampLength(avg) : s.cycleLength
  // period length = average run of consecutive bleeding days, if logged
  const runs: number[] = []
  for (const st of starts) {
    let n = 0
    while (logs[iso(dnum(st) + n)] && logs[iso(dnum(st) + n)].flow !== 'none') n++
    runs.push(n)
  }
  const periodLength = runs.length ? Math.min(10, Math.max(2, Math.round(runs.reduce((a, b) => a + b, 0) / runs.length))) : s.periodLength
  return { lastPeriodStart, cycleLength, periodLength, learned: lastPeriodStart !== s.lastPeriodStart || cycleLength !== s.cycleLength || periodLength !== s.periodLength }
}

export async function getEffectiveCycle(): Promise<CycleSettings & { learned: boolean }> {
  const { getCycle } = await import('./storage')
  return effectiveSettings(await getCycle(), await getLogs())
}
