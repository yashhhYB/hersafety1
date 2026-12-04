// Discreet mode: the app opens as a real calculator. Typing the PIN and pressing "=" opens HerSafety.
// The PIN lives in expo-secure-store (encrypted keychain/keystore); the unlock lasts until the app goes to background.
import * as SecureStore from 'expo-secure-store'

const KEY = 'hs_discreet_pin'
let unlocked = false

export const isValidPin = (pin: string) => /^\d{4}$/.test(pin)

export async function getDiscreetPin(): Promise<string | null> {
  try { return await SecureStore.getItemAsync(KEY) } catch { return null }
}
export async function setDiscreetPin(pin: string | null) {
  try {
    if (pin && isValidPin(pin)) await SecureStore.setItemAsync(KEY, pin)
    else await SecureStore.deleteItemAsync(KEY)
  } catch { /* secure store unavailable (web) */ }
}
export const isUnlocked = () => unlocked
export const setUnlocked = (v: boolean) => { unlocked = v }

/** "=" pressed: true when what she typed is exactly her PIN. */
export const opensApp = (typed: string, pin: string | null) => !!pin && typed === pin

// ---- a small, safe calculator (no eval) --------------------------------------
type Tok = number | '+' | '-' | '×' | '÷'

export function tokenize(expr: string): Tok[] | null {
  const out: Tok[] = []
  let num = ''
  for (const ch of expr) {
    if (/[0-9.]/.test(ch)) { num += ch; continue }
    if ('+-×÷'.includes(ch)) {
      if (num === '') {
        if (ch === '-' && (out.length === 0 || typeof out[out.length - 1] !== 'number')) { num = '-'; continue }
        return null
      }
      const n = Number(num); if (!Number.isFinite(n)) return null
      out.push(n, ch as Tok); num = ''
      continue
    }
    if (ch !== ' ') return null
  }
  if (num === '' || num === '-') return out.length ? null : []
  const n = Number(num); if (!Number.isFinite(n)) return null
  out.push(n)
  return out
}

/** Evaluates + − × ÷ with normal precedence. Returns null for invalid input or division by zero. */
export function evaluate(expr: string): number | null {
  const t = tokenize(expr)
  if (!t || t.length === 0) return null
  // first pass: × and ÷
  const stack: Tok[] = [t[0]]
  for (let i = 1; i < t.length; i += 2) {
    const op = t[i] as Tok, n = t[i + 1] as number
    if (op === '×' || op === '÷') {
      const prev = stack.pop() as number
      if (op === '÷' && n === 0) return null
      stack.push(op === '×' ? prev * n : prev / n)
    } else stack.push(op, n)
  }
  let acc = stack[0] as number
  for (let i = 1; i < stack.length; i += 2) acc = stack[i] === '+' ? acc + (stack[i + 1] as number) : acc - (stack[i + 1] as number)
  return Math.round(acc * 1e10) / 1e10
}
