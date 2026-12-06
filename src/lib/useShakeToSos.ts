import { useEffect } from 'react'
import { Accelerometer } from 'expo-sensors'
import { router } from 'expo-router'
import * as Haptics from 'expo-haptics'
import { createShakeDetector } from './sos'

// Shake 3 times → SOS countdown. Never allowed to crash the app: on devices/browsers without
// a motion sensor it simply stays off.
export function useShakeToSos(enabled = true, silent = false) {
  useEffect(() => {
    if (!enabled) return
    let sub: { remove: () => void } | null = null
    let cancelled = false
    ;(async () => {
      try {
        if (!(await Accelerometer.isAvailableAsync()) || cancelled) return
        const detect = createShakeDetector()
        Accelerometer.setUpdateInterval(100)
        sub = Accelerometer.addListener(({ x, y, z }) => {
          if (detect(Math.sqrt(x * x + y * y + z * z), Date.now())) {
            if (!silent) Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning).catch(() => {}) // Silent SOS: no buzz
            router.navigate('/sos?auto=1&src=shake')
          }
        })
      } catch {
        sub = null // no sensor — SOS button still works
      }
    })()
    return () => { cancelled = true; try { sub?.remove() } catch { /* ignore */ } }
  }, [enabled, silent])
}
