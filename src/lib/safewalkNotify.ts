// SafeWalk backup: local notifications fire even if she closes the app or the screen locks.
// 1) at the arrival time: "Did you reach safely?"  2) when the grace period ends: "Tap to alert your circle".
// The in-app timer still does the automatic SOS while the app is open. Free, no server.
const IDS = { due: 'hs-safewalk-due', last: 'hs-safewalk-last' }

async function N() {
  try { return await import('expo-notifications') } catch { return null }
}

/** When the two backup notifications should fire, for a walk ending at `deadline` (ms). */
export function backupTimes(deadline: number, graceMs = 60_000): { due: Date; last: Date } {
  return { due: new Date(deadline), last: new Date(deadline + graceMs) }
}

export async function scheduleWalkBackup(deadline: number, graceMs = 60_000): Promise<boolean> {
  const Notifications = await N()
  if (!Notifications) return false
  try {
    const perm = await Notifications.requestPermissionsAsync()
    if (!perm.granted) return false
    await Notifications.setNotificationChannelAsync('safewalk', { name: 'SafeWalk check-ins', importance: Notifications.AndroidImportance.MAX, vibrationPattern: [0, 600, 300, 600] })
    await cancelWalkBackup()
    const t = backupTimes(deadline, graceMs)
    if (t.due.getTime() > Date.now()) {
      await Notifications.scheduleNotificationAsync({
        identifier: IDS.due,
        content: { title: 'SafeWalk: did you reach safely?', body: 'Open HerSafety and tap "I’ve arrived" — otherwise your circle will be alerted.', data: { url: '/safewalk' } },
        trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: t.due, channelId: 'safewalk' },
      })
    }
    await Notifications.scheduleNotificationAsync({
      identifier: IDS.last,
      content: { title: 'SafeWalk: no check-in', body: 'Tap to send your SOS to your Safety Circle now.', data: { url: '/sos?auto=1&src=safewalk-timeout' } },
      trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: t.last, channelId: 'safewalk' },
    })
    return true
  } catch { return false }
}

export async function cancelWalkBackup() {
  const Notifications = await N()
  if (!Notifications) return
  for (const id of Object.values(IDS)) { try { await Notifications.cancelScheduledNotificationAsync(id) } catch { /* ignore */ } }
}
