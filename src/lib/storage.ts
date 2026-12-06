// Small on-device storage. Nothing here leaves the phone.
// (Kiro: move cycle logs to expo-sqlite in spec 02; keep vault in expo-secure-store / encrypted.)
import AsyncStorage from '@react-native-async-storage/async-storage'
import type { CycleSettings } from './cycle'

export interface Contact { name: string; phone: string }

const K = { contacts: 'hs.contacts', cycle: 'hs.cycle' }

export async function getContacts(): Promise<Contact[]> {
  const raw = await AsyncStorage.getItem(K.contacts)
  return raw ? (JSON.parse(raw) as Contact[]) : []
}
export async function saveContacts(list: Contact[]) {
  await AsyncStorage.setItem(K.contacts, JSON.stringify(list.slice(0, 5)))
}

export async function getCycle(): Promise<CycleSettings> {
  const raw = await AsyncStorage.getItem(K.cycle)
  if (raw) return JSON.parse(raw) as CycleSettings
  const elevenDaysAgo = new Date(Date.now() - 11 * 86_400_000).toISOString().slice(0, 10)
  return { lastPeriodStart: elevenDaysAgo, cycleLength: 28, periodLength: 5 } // sample until onboarding
}
export async function saveCycle(s: CycleSettings) {
  await AsyncStorage.setItem(K.cycle, JSON.stringify(s))
}

export type LifeStage = 'teen' | 'young' | 'married' | 'ttc' | 'pregnant' | 'postpartum' | 'menopause'
export interface Profile {
  onboarded: boolean
  lifeStage: LifeStage
  /** First name, only for the greeting. Optional. */
  name?: string
  /** Expected due date (YYYY-MM-DD) when lifeStage is 'pregnant'. Stays on the phone. */
  dueDate?: string
  /** Baby's birth date (YYYY-MM-DD) when lifeStage is 'postpartum'. */
  birthDate?: string
  /** Delivery / preferred hospital for the one-tap SafeWalk preset. */
  hospital?: { name: string; lat: number; lon: number }
}

/** How SOS can be started besides the button. Saved on the phone. */
export interface TriggerPrefs { power: boolean; shake: boolean; silent: boolean }
const TRIGGERS = 'hs.triggers'
export const DEFAULT_TRIGGERS: TriggerPrefs = { power: false, shake: false, silent: false }
export async function getTriggerPrefs(): Promise<TriggerPrefs> {
  const raw = await AsyncStorage.getItem(TRIGGERS)
  return raw ? { ...DEFAULT_TRIGGERS, ...(JSON.parse(raw) as Partial<TriggerPrefs>) } : DEFAULT_TRIGGERS
}
const triggerListeners = new Set<(p: TriggerPrefs) => void>()
export async function saveTriggerPrefs(p: TriggerPrefs) {
  await AsyncStorage.setItem(TRIGGERS, JSON.stringify(p))
  triggerListeners.forEach((fn) => fn(p))
}
/** Hear changes made on the triggers screen without restarting the app. Returns an unsubscribe. */
export function onTriggerPrefsChange(fn: (p: TriggerPrefs) => void): () => void {
  triggerListeners.add(fn)
  return () => { triggerListeners.delete(fn) }
}
const PROFILE = 'hs.profile'

export async function getProfile(): Promise<Profile | null> {
  const raw = await AsyncStorage.getItem(PROFILE)
  return raw ? (JSON.parse(raw) as Profile) : null
}
export async function saveProfile(p: Profile) {
  await AsyncStorage.setItem(PROFILE, JSON.stringify(p))
}
