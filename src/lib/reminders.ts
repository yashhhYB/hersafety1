// Gentle local reminders (no server, free): water during the day + "period in 2 days".
// Wording is discreet on purpose — a lock screen can be seen by others.
import { clampLength, type CycleSettings } from './cycle'

export const WATER_HOURS = [10, 13, 16, 19] as const

/** Date (local 9:00) two days before the next predicted period, or null if that's already past. */
export function periodReminderDate(s: CycleSettings, now: Date, daysBefore = 2): Date | null {
  const len = clampLength(s.cycleLength)
  const start = new Date(s.lastPeriodStart + 'T09:00:00')
  if (isNaN(start.getTime())) return null
  const next = new Date(start)
  while (next.getTime() - daysBefore * 86_400_000 <= now.getTime()) next.setDate(next.getDate() + len)
  const remind = new Date(next.getTime() - daysBefore * 86_400_000)
  return remind
}

async function N() {
  try { return await import('expo-notifications') } catch { return null }
}

/** Ask permission, then (re)schedule. Returns false if notifications aren't available or allowed. */
export async function scheduleReminders(opts: { water: boolean; period: boolean; cycle: CycleSettings | null }): Promise<boolean> {
  const Notifications = await N()
  if (!Notifications) return false
  try {
    const perm = await Notifications.requestPermissionsAsync()
    if (!perm.granted) return false
    await Notifications.setNotificationChannelAsync('gentle', { name: 'Gentle reminders', importance: Notifications.AndroidImportance.DEFAULT })
    await Notifications.cancelAllScheduledNotificationsAsync()
    if (opts.water) {
      for (const hour of WATER_HOURS) {
        await Notifications.scheduleNotificationAsync({
          content: { title: '💧 Water break', body: 'A glass of water now — your body will thank you.' },
          trigger: { type: Notifications.SchedulableTriggerInputTypes.DAILY, hour, minute: 0, channelId: 'gentle' },
        })
      }
    }
    if (opts.period && opts.cycle) {
      const when = periodReminderDate(opts.cycle, new Date())
      if (when) {
        await Notifications.scheduleNotificationAsync({
          content: { title: '🌸 Heads-up', body: 'Your cycle may start in about 2 days. Keep your kit ready.' },
          trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: when, channelId: 'gentle' },
        })
      }
    }
    return true
  } catch {
    return false
  }
}

export async function cancelReminders() {
  const Notifications = await N()
  try { await Notifications?.cancelAllScheduledNotificationsAsync() } catch { /* ignore */ }
}

/** One-off "change your pad" reminder in 4 hours (discreet wording). Returns false if not allowed. */
export async function scheduleHygieneReminder(hours = 4): Promise<boolean> {
  const Notifications = await N()
  if (!Notifications) return false
  try {
    const perm = await Notifications.requestPermissionsAsync()
    if (!perm.granted) return false
    await Notifications.setNotificationChannelAsync('gentle', { name: 'Gentle reminders', importance: Notifications.AndroidImportance.DEFAULT })
    await Notifications.scheduleNotificationAsync({
      content: { title: '🌸 Quick check', body: 'Time for a fresh one.' },
      trigger: { type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL, seconds: hours * 3600, channelId: 'gentle' },
    })
    return true
  } catch { return false }
}
