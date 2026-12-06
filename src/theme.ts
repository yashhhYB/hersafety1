// Design tokens — v2 ("fresh, simple, standard"). Same palette family as the Figma file
// "HerSafety — Complete App (Final)", extended with spacing, type scale and soft shadows so
// every screen looks like one product. Kiro/Cursor: never hard-code a colour outside this file.
export const C = {
  bg: '#FFF7F8',
  surface: '#FFFFFF',
  coral: '#FF5A79',
  coralDark: '#B4234A',
  coralSoft: '#FFE3E8',
  berry: '#2D1B4E',
  berrySoft: '#3E2A66',
  lilac: '#EEE9FF',
  lilacInk: '#5B45C9',
  mint: '#DDF7EF',
  mintInk: '#12795E',
  butter: '#FFF4D1',
  butterInk: '#8A5A00',
  sky: '#E3F1FF',
  skyInk: '#1B5FA8',
  peach: '#FFE8D6',
  peachInk: '#A3480F',
  muted: '#6A5E7D',
  line: '#F1E6EA',
  white: '#FFFFFF',
  danger: '#D7263D',
} as const

export const F = {
  display: 'BricolageGrotesque_800ExtraBold',
  body: 'PlusJakartaSans_400Regular',
  semi: 'PlusJakartaSans_600SemiBold',
  bold: 'PlusJakartaSans_700Bold',
} as const

/** Type scale (px). Keep body ≥ 15 so it reads on small, cheap screens. */
export const T = { hero: 34, h1: 28, h2: 22, h3: 17, body: 15, small: 13, tiny: 11 } as const

/** 4-pt spacing scale. */
export const S = { xs: 4, sm: 8, md: 12, lg: 16, xl: 20, xxl: 28 } as const

export const R = { card: 24, tile: 20, chip: 999, pill: 999, input: 16 } as const

/** Soft shadow used on white cards so the page has depth without borders. */
export const SHADOW = {
  shadowColor: '#2D1B4E',
  shadowOpacity: 0.06,
  shadowRadius: 14,
  shadowOffset: { width: 0, height: 6 },
  elevation: 2,
} as const

/** Tinted card pairs: background + ink. Use a pair, never mix. */
export const TINT = {
  coral: { bg: C.coralSoft, ink: C.coralDark },
  lilac: { bg: C.lilac, ink: C.lilacInk },
  mint: { bg: C.mint, ink: C.mintInk },
  butter: { bg: C.butter, ink: C.butterInk },
  sky: { bg: C.sky, ink: C.skyInk },
  peach: { bg: C.peach, ink: C.peachInk },
  berry: { bg: C.berry, ink: C.white },
} as const
export type Tint = keyof typeof TINT
