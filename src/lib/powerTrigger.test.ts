import { describe, it, expect } from 'vitest'
import fc from 'fast-check'
import { toSosSource, SOURCE_LABEL, feed, initialPowerState, POWER_TRIGGER, type ScreenEvent } from './powerTrigger'

function run(times: number[], start = initialPowerState()) {
  let s = start, fired: number[] = []
  const ev: ScreenEvent[] = ['off', 'on', 'off', 'on', 'off', 'on', 'off', 'on']
  times.forEach((t, i) => { const r = feed(s, ev[i % 8], t); s = r.state; if (r.trigger) fired.push(t) })
  return { s, fired }
}

describe('power-button double press', () => {
  it('fires on off/on/off/on within the window', () => {
    expect(run([0, 300, 700, 1000]).fired).toEqual([1000])
  })
  it('does not fire on a single press (off/on)', () => {
    expect(run([0, 300]).fired).toEqual([])
  })
  it('does not fire when the sequence is too slow', () => {
    expect(run([0, 900, 1800, 2700]).fired).toEqual([])
  })
  it('ignores bounce transitions closer than MIN_GAP_MS', () => {
    // 4 fast flickers within 100 ms must not count as a double press
    expect(run([0, 30, 60, 90]).fired).toEqual([])
  })
  it('respects the cool-down after a trigger', () => {
    const { fired } = run([0, 300, 700, 1000, 2000, 2300, 2700, 3000])
    expect(fired).toEqual([1000])
  })
  it('fires again after the cool-down', () => {
    const t2 = 1000 + POWER_TRIGGER.COOLDOWN_MS + 100
    const { fired } = run([0, 300, 700, 1000, t2, t2 + 300, t2 + 700, t2 + 1000])
    expect(fired).toEqual([1000, t2 + 1000])
  })
  it('property: never fires with fewer than 4 transitions inside any 1.6 s window', () => {
    fc.assert(fc.property(fc.array(fc.integer({ min: 200, max: 3000 }), { minLength: 1, maxLength: 12 }), (gaps) => {
      // gaps ≥ 200 ms and at least one gap > 1600/3 guarantees no 4 transitions in a window only if spacing large;
      // we check the invariant directly instead: whenever it fires, the last 4 accepted stamps fit in WINDOW_MS.
      let t = 0, s = initialPowerState(), ok = true, accepted: number[] = []
      for (const g of gaps) {
        t += g
        const before = s.stamps.length
        const r = feed(s, 'off', t)
        if (r.trigger) { const last4 = [...accepted.slice(-3), t]; ok = ok && last4.length === 4 && t - last4[0] <= POWER_TRIGGER.WINDOW_MS; accepted = [] }
        else if (r.state.stamps.length > before || r.state.stamps[r.state.stamps.length - 1] === t) accepted.push(t)
        s = r.state
      }
      return ok
    }))
  })
})

describe('SOS source from a deep link', () => {
  it('accepts every known source, including the tile and the notification button', () => {
    for (const s of Object.keys(SOURCE_LABEL)) expect(toSosSource(s)).toBe(s)
    expect(toSosSource('tile')).toBe('tile')
    expect(toSosSource('notification')).toBe('notification')
  })
  it('anything else falls back instead of crashing the SOS screen (property)', () => {
    fc.assert(fc.property(fc.anything(), (junk) => {
      const out = toSosSource(junk, 'button')
      return out in SOURCE_LABEL && (out === junk || out === 'button')
    }))
    expect(toSosSource(undefined, 'notification')).toBe('notification')
    expect(toSosSource(['tile'])).toBe('button')
  })
})
