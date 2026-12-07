// HerSafety UI kit v2 — the small set of pieces every screen is built from.
// Rules: min tap target 44 px, body text ≥ 15 px, one accent per card, tinted pairs from TINT only.
import { Pressable, Text, View, type ViewStyle, type TextStyle, type PressableProps } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import type { ReactNode, ComponentType } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react-native'
import { router } from 'expo-router'
import { C, F, R, S, T, SHADOW, TINT, type Tint } from '@/theme'

export function Screen({ children, bg = C.bg }: { children: ReactNode; bg?: string }) {
  return <SafeAreaView edges={['top']} style={{ flex: 1, backgroundColor: bg }}>{children}</SafeAreaView>
}

export function H1({ children, color = C.berry, style }: { children: ReactNode; color?: string; style?: TextStyle }) {
  return <Text maxFontSizeMultiplier={1.25} style={[{ fontFamily: F.display, fontSize: T.h1, color, letterSpacing: -0.5 }, style]}>{children}</Text>
}
export function H2({ children, color = C.berry, style }: { children: ReactNode; color?: string; style?: TextStyle }) {
  return <Text maxFontSizeMultiplier={1.25} style={[{ fontFamily: F.display, fontSize: T.h2, color, letterSpacing: -0.3 }, style]}>{children}</Text>
}
export function Body({ children, style, muted }: { children: ReactNode; style?: TextStyle; muted?: boolean }) {
  return <Text maxFontSizeMultiplier={1.4} style={[{ fontFamily: F.body, fontSize: T.body, color: muted ? C.muted : C.berry, lineHeight: 22 }, style]}>{children}</Text>
}
export function Label({ children, style, color = C.berry }: { children: ReactNode; style?: TextStyle; color?: string }) {
  return <Text maxFontSizeMultiplier={1.3} style={[{ fontFamily: F.bold, fontSize: T.body, color }, style]}>{children}</Text>
}
export function Small({ children, style, color = C.muted }: { children: ReactNode; style?: TextStyle; color?: string }) {
  return <Text maxFontSizeMultiplier={1.3} style={[{ fontFamily: F.semi, fontSize: T.small, color }, style]}>{children}</Text>
}

/** Section heading with an optional "See all" link on the right. */
export function SectionTitle({ title, action, onAction }: { title: string; action?: string; onAction?: () => void }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between', marginTop: S.sm }}>
      <H2>{title}</H2>
      {action && onAction ? (
        <Pressable onPress={onAction} hitSlop={10} style={{ flexDirection: 'row', alignItems: 'center', gap: 2 }}>
          <Small color={C.coralDark}>{action}</Small><ChevronRight color={C.coralDark} size={16} />
        </Pressable>
      ) : null}
    </View>
  )
}

type Variant = 'primary' | 'dark' | 'soft' | 'white' | 'ghost' | 'danger'
const bgFor: Record<Variant, string> = { primary: C.coral, dark: C.berry, soft: C.coralSoft, white: C.white, ghost: 'transparent', danger: C.danger }
const fgFor: Record<Variant, string> = { primary: C.white, dark: C.white, soft: C.coralDark, white: C.berry, ghost: C.coralDark, danger: C.white }

export function Button({ label, variant = 'primary', style, icon: Icon, small, ...rest }: {
  label: string; variant?: Variant; style?: ViewStyle; icon?: ComponentType<{ color: string; size: number }>; small?: boolean
} & PressableProps) {
  return (
    <Pressable
      accessibilityRole="button"
      style={({ pressed }) => [{
        backgroundColor: bgFor[variant], borderRadius: R.pill, paddingVertical: small ? 11 : 16, paddingHorizontal: 18, minHeight: 44,
        alignItems: 'center', justifyContent: 'center', flexDirection: 'row', gap: 8,
        opacity: pressed ? 0.85 : 1, transform: [{ scale: pressed ? 0.98 : 1 }],
        borderWidth: variant === 'white' ? 1 : 0, borderColor: C.line,
      }, style]}
      {...rest}>
      {Icon ? <Icon color={fgFor[variant]} size={18} /> : null}
      <Text style={{ fontFamily: F.bold, fontSize: small ? 14 : 16, color: fgFor[variant], textAlign: 'center', flexShrink: 1 }}>{label}</Text>
    </Pressable>
  )
}

export function Card({ children, bg = C.white, style, onPress, flat }: { children: ReactNode; bg?: string; style?: ViewStyle; onPress?: () => void; flat?: boolean }) {
  const base: ViewStyle = { backgroundColor: bg, borderRadius: R.card, padding: S.lg, ...(bg === C.white && !flat ? SHADOW : {}) }
  if (onPress) {
    return (
      <Pressable onPress={onPress} style={({ pressed }) => [base, { transform: [{ scale: pressed ? 0.985 : 1 }] }, style]}>{children}</Pressable>
    )
  }
  return <View style={[base, style]}>{children}</View>
}

/** Tinted card — pass a tint name, children get the matching ink via TINT. */
export function TintCard({ tint, children, style, onPress }: { tint: Tint; children: ReactNode; style?: ViewStyle; onPress?: () => void }) {
  return <Card bg={TINT[tint].bg} style={style} onPress={onPress}>{children}</Card>
}

/** Small rounded chip; `on` = selected. */
export function Chip({ label, on, onPress, color = C.berry, dot }: { label: string; on?: boolean; onPress?: () => void; color?: string; dot?: string }) {
  return (
    <Pressable onPress={onPress} accessibilityRole={onPress ? 'radio' : undefined} accessibilityState={onPress ? { selected: !!on } : undefined}
      style={{ flexDirection: 'row', alignItems: 'center', gap: 6, borderRadius: R.chip, paddingHorizontal: 14, paddingVertical: 9, minHeight: 36,
        backgroundColor: on ? color : C.white, borderWidth: 1, borderColor: on ? color : C.line }}>
      {dot ? <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: dot }} /> : null}
      <Text style={{ fontFamily: F.semi, fontSize: T.small + 1, color: on ? C.white : C.berry }}>{label}</Text>
    </Pressable>
  )
}

/** Square-ish action tile with icon + label (+ optional hint). Used for quick actions. */
export function IconTile({ tint, label, hint, Icon, onPress, width = '47.5%' }: {
  tint: Tint; label: string; hint?: string; Icon: ComponentType<{ color: string; size: number; strokeWidth?: number }>; onPress: () => void; width?: ViewStyle['width']
}) {
  const { bg, ink } = TINT[tint]
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={label}
      style={({ pressed }) => ({ backgroundColor: bg, borderRadius: R.tile, padding: S.lg, width, gap: 10, minHeight: 104, transform: [{ scale: pressed ? 0.97 : 1 }] })}>
      <View style={{ width: 40, height: 40, borderRadius: 14, backgroundColor: tint === 'berry' ? 'rgba(255,255,255,0.15)' : 'rgba(255,255,255,0.6)', alignItems: 'center', justifyContent: 'center' }}>
        <Icon color={ink} size={22} strokeWidth={2.2} />
      </View>
      <View>
        <Text style={{ fontFamily: F.bold, color: ink, fontSize: T.body }}>{label}</Text>
        {hint ? <Text style={{ fontFamily: F.body, color: ink, fontSize: T.small, opacity: 0.8, marginTop: 2 }}>{hint}</Text> : null}
      </View>
    </Pressable>
  )
}

/** One-line row: icon bubble, title, subtitle, chevron. */
export function Row({ Icon, left, tint = 'coral', title, sub, right, onPress }: {
  Icon?: ComponentType<{ color: string; size: number }>; left?: ReactNode; tint?: Tint; title: string; sub?: string; right?: ReactNode; onPress?: () => void
}) {
  const { bg, ink } = TINT[tint]
  return (
    <Pressable onPress={onPress} disabled={!onPress} style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12, opacity: pressed ? 0.7 : 1 })}>
      {left ?? (Icon ? <View style={{ width: 40, height: 40, borderRadius: 14, backgroundColor: bg, alignItems: 'center', justifyContent: 'center' }}><Icon color={ink} size={20} /></View> : null)}
      <View style={{ flex: 1 }}>
        <Text style={{ fontFamily: F.bold, color: C.berry, fontSize: T.body }}>{title}</Text>
        {sub ? <Text style={{ fontFamily: F.body, color: C.muted, fontSize: T.small, marginTop: 2 }}>{sub}</Text> : null}
      </View>
      {right ?? (onPress ? <ChevronRight color={C.muted} size={18} /> : null)}
    </Pressable>
  )
}

export function Divider() { return <View style={{ height: 1, backgroundColor: C.line }} /> }

/** Letter avatar. */
export function Avatar({ name, tint = 'lilac', size = 40 }: { name: string; tint?: Tint; size?: number }) {
  const { bg, ink } = TINT[tint]
  return (
    <View style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: bg, alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: C.white }}>
      <Text style={{ fontFamily: F.bold, color: ink, fontSize: size * 0.42 }}>{name.trim().slice(0, 1).toUpperCase() || '?'}</Text>
    </View>
  )
}

export function Progress({ value, max, color = C.coral, track = 'rgba(45,27,78,0.08)' }: { value: number; max: number; color?: string; track?: string }) {
  const pct = max > 0 ? Math.max(0, Math.min(1, value / max)) : 0
  return (
    <View style={{ height: 8, borderRadius: 4, backgroundColor: track, overflow: 'hidden' }} accessibilityRole="progressbar" accessibilityValue={{ min: 0, max, now: value }}>
      <View style={{ width: `${pct * 100}%`, height: '100%', backgroundColor: color, borderRadius: 4 }} />
    </View>
  )
}

/** Back arrow + title for stack screens. */
export function TopBar({ title, right }: { title?: string; right?: ReactNode }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: S.lg, paddingTop: S.sm, paddingBottom: S.xs }}>
      <Pressable onPress={() => router.back()} accessibilityLabel="Back" hitSlop={12}
        style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: C.white, alignItems: 'center', justifyContent: 'center', ...SHADOW }}>
        <ChevronLeft color={C.berry} />
      </Pressable>
      {title ? <Text style={{ fontFamily: F.display, fontSize: T.h2, color: C.berry, flex: 1 }}>{title}</Text> : <View style={{ flex: 1 }} />}
      {right}
    </View>
  )
}

/** Tiny pill tag ("DEMO", "NEW", "TEST"). */
export function Tag({ label, tint = 'butter' }: { label: string; tint?: Tint }) {
  const { bg, ink } = TINT[tint]
  return (
    <View style={{ alignSelf: 'flex-start', backgroundColor: bg, borderRadius: R.chip, paddingHorizontal: 10, paddingVertical: 4 }}>
      <Text style={{ fontFamily: F.bold, fontSize: T.tiny, color: ink, letterSpacing: 0.6 }}>{label.toUpperCase()}</Text>
    </View>
  )
}

/** Design v3: 72×72 rounded-square icon button with the label underneath (Home quick actions). */
export function IconSquare({ Icon, bg, fg, label, onPress, white }: {
  Icon: ComponentType<{ color: string; size: number; strokeWidth?: number }>; bg?: string; fg?: string; label: string; onPress: () => void; white?: boolean
}) {
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={label} style={({ pressed }) => ({ alignItems: 'center', gap: 6, flex: 1, transform: [{ scale: pressed ? 0.95 : 1 }] })}>
      <View style={{ width: 72, height: 72, borderRadius: 24, backgroundColor: white ? C.white : bg, alignItems: 'center', justifyContent: 'center', ...(white ? SHADOW : {}) }}>
        <Icon color={white ? C.berry : (fg ?? C.berry)} size={27} strokeWidth={2} />
      </View>
      <Text maxFontSizeMultiplier={1.2} numberOfLines={2} style={{ fontFamily: F.semi, fontSize: 12, lineHeight: 16, color: C.berry, textAlign: 'center' }}>{label}</Text>
    </Pressable>
  )
}

/** Design v3: 42-px round white back button. */
export function BackButton({ onPress, light }: { onPress?: () => void; light?: boolean }) {
  return (
    <Pressable onPress={onPress ?? (() => router.back())} accessibilityLabel="Back" hitSlop={10}
      style={{ width: 42, height: 42, borderRadius: 21, backgroundColor: light ? 'rgba(255,255,255,0.14)' : C.white, alignItems: 'center', justifyContent: 'center', ...(light ? {} : SHADOW) }}>
      <ChevronLeft color={light ? C.white : C.berry} />
    </Pressable>
  )
}

/** Design v3: white tile with a tinted 42-px icon square, title and one-line hint (Safety hub grid). */
export function Tile({ Icon, tint, title, sub, onPress, width = '47.5%' }: {
  Icon: ComponentType<{ color: string; size: number }>; tint: Tint; title: string; sub: string; onPress: () => void; width?: ViewStyle['width']
}) {
  const { bg, ink } = TINT[tint]
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={title}
      style={({ pressed }) => ({ width, backgroundColor: C.white, borderRadius: 22, padding: 14, gap: 8, ...SHADOW, transform: [{ scale: pressed ? 0.97 : 1 }] })}>
      <View style={{ width: 42, height: 42, borderRadius: 14, backgroundColor: bg, alignItems: 'center', justifyContent: 'center' }}><Icon color={ink} size={22} /></View>
      <Text style={{ fontFamily: F.bold, fontSize: 14, color: C.berry }}>{title}</Text>
      <Text style={{ fontFamily: F.body, fontSize: 11, color: C.muted }} numberOfLines={2}>{sub}</Text>
    </Pressable>
  )
}

/** Design v3: full-width coral CTA pill with glow. */
export function Cta({ label, onPress, dark, style }: { label: string; onPress: () => void; dark?: boolean; style?: ViewStyle }) {
  return (
    <Pressable onPress={onPress} accessibilityRole="button" style={({ pressed }) => [{
      backgroundColor: dark ? C.berry : C.coral, borderRadius: 28, paddingVertical: 16, alignItems: 'center',
      shadowColor: dark ? C.berry : C.coral, shadowOpacity: 0.3, shadowRadius: 12, shadowOffset: { width: 0, height: 8 }, elevation: 4, opacity: pressed ? 0.9 : 1,
    }, style]}>
      <Text style={{ fontFamily: F.bold, fontSize: 16, color: C.white }}>{label}</Text>
    </Pressable>
  )
}

/** Page padding that clears the floating tab bar. */
export const TAB_CLEARANCE = 110
