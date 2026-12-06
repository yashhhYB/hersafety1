import { describe, it, expect } from 'vitest'
import { EXTRA5, enExtra5 } from './i18n-extra5'

const holes = (s: string) => (s.match(/\{[a-z]+\}/g) ?? []).sort().join(',')

describe('sprint S1b / S2-lite strings', () => {
  it('every language has exactly the English keys, none empty', () => {
    const keys = Object.keys(enExtra5).sort()
    for (const [lang, dict] of Object.entries(EXTRA5)) {
      expect(Object.keys(dict).sort(), lang).toEqual(keys)
      for (const k of keys) expect((dict as Record<string, string>)[k].trim().length, `${lang}.${k}`).toBeGreaterThan(0)
    }
  })
  it('placeholders ({name}, {a}, {b}) survive translation', () => {
    for (const [lang, dict] of Object.entries(EXTRA5)) {
      for (const [k, en] of Object.entries(enExtra5)) expect(holes((dict as Record<string, string>)[k]), `${lang}.${k}`).toBe(holes(en))
    }
  })
  it('safety numbers and the app name are never translated away', () => {
    for (const [lang, dict] of Object.entries(EXTRA5)) {
      for (const k of ['sx_delivered', 'sx_partial', 'sx_failed', 'sx_check_112', 'sx_test_112', 'inv_msg'] as const) expect(dict[k], `${lang}.${k}`).toContain('112')
      expect(dict.inv_msg, lang).toContain('HerSafety')
      expect(dict.inv_example, lang).toContain('EXAMPLE')
    }
  })
})
