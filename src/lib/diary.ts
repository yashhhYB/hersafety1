// Incident diary — private notes with automatic date/time (and optional location), shareable as text.
import AsyncStorage from '@react-native-async-storage/async-storage'

export interface DiaryEntry { id: string; at: string; text: string; lat?: number; lon?: number }
const KEY = 'hs.diary'

export async function getDiary(): Promise<DiaryEntry[]> {
  const raw = await AsyncStorage.getItem(KEY)
  return raw ? (JSON.parse(raw) as DiaryEntry[]) : []
}
export async function addEntry(e: Omit<DiaryEntry, 'id' | 'at'>, now = new Date()): Promise<DiaryEntry[]> {
  const list = await getDiary()
  const entry: DiaryEntry = { ...e, text: e.text.trim(), id: `${now.getTime()}`, at: now.toISOString() }
  const next = [entry, ...list]
  await AsyncStorage.setItem(KEY, JSON.stringify(next))
  return next
}
export async function deleteEntry(id: string): Promise<DiaryEntry[]> {
  const next = (await getDiary()).filter((e) => e.id !== id)
  await AsyncStorage.setItem(KEY, JSON.stringify(next))
  return next
}

/** Plain-text export for police / NCW / lawyer. Times in IST so the record is unambiguous in India. */
export function formatEntry(e: DiaryEntry): string {
  const when = new Date(e.at).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata', dateStyle: 'medium', timeStyle: 'short' })
  const where = e.lat != null && e.lon != null ? `\nLocation: https://maps.google.com/?q=${e.lat.toFixed(5)},${e.lon.toFixed(5)}` : ''
  return `Incident note — ${when} IST${where}\n\n${e.text}\n\n(Recorded in HerSafety at the time above.)`
}
