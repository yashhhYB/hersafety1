// Small-screen helpers. HerSafety must work on ₹6,000 phones (320–360 px wide) and look right on 6.7" ones.
import { useWindowDimensions } from 'react-native'

export function useBreakpoint() {
  const { width, height, fontScale } = useWindowDimensions()
  const small = width < 360
  const large = width >= 600
  /** Scale a design-time size (made for 390 px) to this screen, clamped so it never gets silly. */
  const scale = (n: number, min = 0.82, max = 1.15) => Math.round(n * Math.min(max, Math.max(min, width / 390)))
  return { width, height, small, large, fontScale, scale, pad: small ? 14 : 20 }
}
