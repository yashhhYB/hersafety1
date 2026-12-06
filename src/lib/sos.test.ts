import { describe, it, expect, vi } from 'vitest'
import fc from 'fast-check'

// sos.ts imports native modules; stub them so the pure logic can be tested in Node.
vi.mock('expo-sms', () => ({}))
vi.mock('expo-location', () => ({}))
vi.mock('react-native', () => ({ Linking: {} }))
const { buildSosMessage, createShakeDetector, composerOutcome, exampleSosMessage, buildInviteMessage, EXAMPLE_COORDS } = await import('./sos')

describe('SOS message', () => {
  it('always mentions 112 and includes coordinates when known', () => {
    fc.assert(fc.property(fc.double({ min: -90, max: 90, noNaN: true }), fc.double({ min: -180, max: 180, noNaN: true }), (lat, lon) => {
      const m = buildSosMessage(lat, lon)
      return m.includes('112') && m.includes(lat.toFixed(6)) && m.includes(lon.toFixed(6))
    }))
  })
  it('still asks for help when location is unknown', () => {
    expect(buildSosMessage(null, null)).toMatch(/call me/)
  })
})

describe('shake detector', () => {
  it('never fires on gentle movement', () => {
    fc.assert(fc.property(fc.array(fc.double({ min: 0, max: 2.3, noNaN: true }), { maxLength: 200 }), (mags) => {
      const d = createShakeDetector()
      return mags.every((m, i) => d(m, i * 100) === false)
    }))
  })
  it('fires on 3 strong shakes within 1.5 s', () => {
    const d = createShakeDetector()
    expect([d(3, 0), d(3, 400), d(3, 800)]).toEqual([false, false, true])
  })
  it('does not fire when shakes are too far apart', () => {
    const d = createShakeDetector()
    expect([d(3, 0), d(3, 2000), d(3, 4000)]).toEqual([false, false, false])
  })
})

describe('SOS message with live link', () => {
  it('uses the live tracking link when there is one, and still mentions 112', () => {
    const m = buildSosMessage(18.5, 73.8, 'https://me.github.io/hersafety/live/?t=abc')
    expect(m).toContain('Track me live: https://me.github.io/hersafety/live/?t=abc')
    expect(m).toContain('112')
  })
})

describe('SOS message — pregnancy and test flags', () => {
  it('adds the pregnancy line responders need', () => {
    const m = buildSosMessage(18.5, 73.8, null, { pregnant: true, weeks: 32 })
    expect(m).toContain('I am pregnant (32 weeks)')
    expect(m).toContain('call 112')
  })
  it('marks rehearsals clearly', () => {
    expect(buildSosMessage(null, null, null, { test: true })).toMatch(/^TEST from HerSafety/)
  })
})

describe('SMS composer result', () => {
  it("counts 'sent' and Android's 'unknown' as sent, and only an explicit cancel as not sent", () => {
    expect(composerOutcome('sent')).toBe('sent')
    expect(composerOutcome('unknown')).toBe('sent')
    expect(composerOutcome('cancelled')).toBe('failed')
  })
})

describe('circle invites', () => {
  it('the preview is the exact SOS text, clearly marked EXAMPLE', () => {
    const m = exampleSosMessage()
    expect(m.startsWith('EXAMPLE')).toBe(true)
    expect(m).toContain(buildSosMessage(EXAMPLE_COORDS.lat, EXAMPLE_COORDS.lon))
    expect(m).toContain('112')
    expect(m).not.toMatch(/^SOS from HerSafety/)
  })
  it('the invite carries the privacy link when there is one, and nothing odd when there is not', () => {
    const body = 'I added you as my safety contact in HerSafety.'
    expect(buildInviteMessage(body, 'Privacy:', 'https://hersafety-pages.vercel.app/privacy')).toBe(`${body} Privacy: https://hersafety-pages.vercel.app/privacy`)
    expect(buildInviteMessage(body, 'Privacy:', undefined)).toBe(body)
    expect(buildInviteMessage(body, 'Privacy:', '  ')).toBe(body)
  })
})
