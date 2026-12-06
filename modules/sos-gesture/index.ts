// JS wrapper for the Android power-button SOS watcher. Safe everywhere: in Expo Go, on iOS and on
// web every call is a no-op and `available` is false, so screens can show "available in the installed app".
import { Platform } from 'react-native'

type Sub = { remove: () => void }
interface Native {
  start(): boolean
  stop(): boolean
  isRunning(): boolean
  isEnabled(): boolean
  canUseFullScreenIntent(): boolean
  openFullScreenIntentSettings(): boolean
  openBatterySettings(): boolean
  openEmergencySosSettings(): boolean
  addListener(event: 'onSosTrigger', fn: (e: { source: string; at: number }) => void): Sub
}

let native: Native | null = null
if (Platform.OS === 'android') {
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const { requireOptionalNativeModule } = require('expo-modules-core') as { requireOptionalNativeModule: (n: string) => Native | null }
    native = requireOptionalNativeModule('SosGesture')
  } catch { native = null }
}

export const SosGesture = {
  /** True only in a development/production build on Android (never in Expo Go). */
  available: native != null,
  start: () => !!native?.start(),
  stop: () => !!native?.stop(),
  isRunning: () => !!native?.isRunning(),
  isEnabled: () => !!native?.isEnabled(),
  canUseFullScreenIntent: () => (native ? native.canUseFullScreenIntent() : true),
  openFullScreenIntentSettings: () => !!native?.openFullScreenIntentSettings(),
  openBatterySettings: () => !!native?.openBatterySettings(),
  openEmergencySosSettings: () => !!native?.openEmergencySosSettings(),
  onTrigger(fn: (e: { source: string; at: number }) => void): Sub {
    return native ? native.addListener('onSosTrigger', fn) : { remove() {} }
  },
}
