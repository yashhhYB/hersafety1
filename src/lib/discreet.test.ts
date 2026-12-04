import { describe, it, expect, vi } from 'vitest'
import fc from 'fast-check'
vi.mock('expo-secure-store', () => ({}))
vi.mock('@react-native-async-storage/async-storage', () => ({ default: {} }))
const { evaluate, opensApp, isValidPin } = await import('./discreet')
const { formatEntry } = await import('./diary')

describe('discreet calculator', () => {
  it('does normal maths with precedence', () => {
    expect(evaluate('2+3×4')).toBe(14)
    expect(evaluate('10÷4')).toBe(2.5)
    expect(evaluate('-5+2')).toBe(-3)
    expect(evaluate('0.1+0.2')).toBe(0.3)
  })
  it('rejects nonsense and division by zero instead of crashing', () => {
    for (const s of ['1÷0', '++', '3×', 'abc', '2..3+1']) expect(evaluate(s)).toBeNull()
  })
  it('adding two numbers matches JavaScript (property)', () => {
    fc.assert(fc.property(fc.integer({ min: 0, max: 99999 }), fc.integer({ min: 0, max: 99999 }), (a, b) => evaluate(`${a}+${b}`) === a + b))
  })
  it('never throws on any input (property)', () => {
    fc.assert(fc.property(fc.array(fc.constantFrom('0', '1', '9', '.', '+', '-', '×', '÷')).map((a) => a.join('')), (s) => { evaluate(s); return true }))
  })
  it('only the exact PIN opens the app', () => {
    expect(opensApp('2580', '2580')).toBe(true)
    expect(opensApp('2581', '2580')).toBe(false)
    expect(opensApp('2580', null)).toBe(false)
    fc.assert(fc.property(fc.stringMatching(/^\d{4}$/), fc.stringMatching(/^\d{4}$/), (a, b) => opensApp(a, b) === (a === b)))
  })
  it('PIN must be 4 digits', () => {
    expect(isValidPin('1234')).toBe(true)
    expect(isValidPin('12a4')).toBe(false)
    expect(isValidPin('123')).toBe(false)
  })
})

describe('incident diary export', () => {
  it('includes IST time, the note and a map link when location is known', () => {
    const s = formatEntry({ id: '1', at: '2026-12-04T15:30:00.000Z', text: 'He followed me from the bus stop.', lat: 18.52, lon: 73.85 })
    expect(s).toContain('IST')
    expect(s).toContain('9:00')
    expect(s).toContain('followed me')
    expect(s).toContain('maps.google.com/?q=18.52000,73.85000')
  })
})
