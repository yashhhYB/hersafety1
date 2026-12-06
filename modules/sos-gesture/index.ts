// JS wrapper for the Android SOS triggers module: power-button watcher, Quick Settings tile
// (SosTileService — pure native, nothing to call from JS) and the notification's SOS action.
// Safe everywhere: in Expo Go, on iOS and on web every call is a no-op and `available` is false,
// so screens can show "available in the installed app". The tile and the notification action open
// hersafety://sos?auto=1&src=tile|notification, which Expo Router sends to src/app/(tabs)/sos.tsx.
import { Platform } from 'react-native'

type Sub = { remove: () => void }
interface Native {
  start(): boolean
  stop(): boolean
  isRunning(): boolean
  isEnabled(): boolean
  /** Added in sprint S1b — missing in older installed builds, so always call it optionally. */
  setSilent?(silent: boolean): boolean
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
  /** Silent SOS for the power-button trigger: no vibration, no alert sound. No-op where unsupported. */
  setSilent: (silent: boolean) => { try { return !!native?.setSilent?.(silent) } catch { return false } },
  canUseFullScreenIntent: () => (native ? native.canUseFullScreenIntent() : true),
  openFullScreenIntentSettings: () => !!native?.openFullScreenIntentSettings(),
  openBatterySettings: () => !!native?.openBatterySettings(),
  openEmergencySosSettings: () => !!native?.openEmergencySosSettings(),
  onTrigger(fn: (e: { source: string; at: number }) => void): Sub {
    return native ? native.addListener('onSosTrigger', fn) : { remove() {} }
  },
}
