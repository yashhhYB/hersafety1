// Power-button SOS trigger — the pure, testable part.
//
// Android never tells an app about power-button presses on a locked phone (only the phone's own
// Emergency SOS, press 5×, gets that). What an app CAN see, from a foreground service, is the screen
// turning OFF and ON. A quick double press of power looks like:  OFF → ON → OFF → ON  within ~1.5 s
// (or ON → OFF → ON → OFF when the screen was on). This module turns a stream of screen events into a
// single "trigger" decision with a cool-down, so the native side stays tiny: it just forwards
// ACTION_SCREEN_OFF / ACTION_SCREEN_ON timestamps to `feed()`.
//
// Tuning: presses faster than MIN_GAP_MS are ignored (bounce / pocket), the whole sequence must fit in
// WINDOW_MS, and after a trigger nothing fires again for COOLDOWN_MS so one panic doesn't start five SOS.

export type ScreenEvent = 'off' | 'on'

export const POWER_TRIGGER = {
  /** Whole off/on/off/on sequence must fit inside this window. */
  WINDOW_MS: 1600,
  /** Two consecutive transitions closer than this are treated as one (bounce). */
  MIN_GAP_MS: 120,
  /** After a trigger, ignore everything for this long. */
  COOLDOWN_MS: 15_000,
  /** Number of transitions that make a double press (off,on,off,on). */
  TRANSITIONS: 4,
} as const

export interface PowerTriggerState {
  stamps: number[]       // recent accepted transition times
  lastTrigger: number | null
}

export const initialPowerState = (): PowerTriggerState => ({ stamps: [], lastTrigger: null })

export interface FeedResult { state: PowerTriggerState; trigger: boolean }

/**
 * Feed one screen transition. Returns the new state and whether an SOS should be armed now.
 * Pure: same inputs → same outputs; no timers inside.
 */
export function feed(state: PowerTriggerState, _event: ScreenEvent, now: number, cfg = POWER_TRIGGER): FeedResult {
  if (state.lastTrigger != null && now - state.lastTrigger < cfg.COOLDOWN_MS) return { state, trigger: false }
  const last = state.stamps[state.stamps.length - 1]
  if (last != null && now - last < cfg.MIN_GAP_MS) return { state, trigger: false }       // bounce
  const stamps = [...state.stamps, now].filter((t) => now - t <= cfg.WINDOW_MS).slice(-cfg.TRANSITIONS)
  if (stamps.length >= cfg.TRANSITIONS) {
    return { state: { stamps: [], lastTrigger: now }, trigger: true }
  }
  return { state: { ...state, stamps }, trigger: false }
}

/** Where an SOS came from — shown on the SOS screen and stored with the alert for honest metrics. */
export type SosSource = 'button' | 'shake' | 'power' | 'tile' | 'notification' | 'widget' | 'safewalk-timeout' | 'duress' | 'test'

const SOURCES: readonly SosSource[] = ['button', 'shake', 'power', 'tile', 'notification', 'widget', 'safewalk-timeout', 'duress', 'test']

/** Reads the `src` deep-link parameter safely: anything unknown (or missing) becomes `fallback`. */
export function toSosSource(src: unknown, fallback: SosSource = 'button'): SosSource {
  return typeof src === 'string' && (SOURCES as readonly string[]).includes(src) ? (src as SosSource) : fallback
}

/** English labels for logs and metrics. Screens translate with the `src_*` keys instead. */
export const SOURCE_LABEL: Record<SosSource, string> = {
  button: 'SOS button', shake: 'Shake', power: 'Power button ×2', tile: 'Quick Settings tile',
  notification: 'Notification', widget: 'Home-screen widget', 'safewalk-timeout': 'SafeWalk missed check-in',
  duress: 'Duress PIN', test: 'Test',
}
