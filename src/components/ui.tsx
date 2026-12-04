import { Pressable, Text, View, type ViewStyle, type TextStyle, type PressableProps } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import type { ReactNode } from 'react'
import { C, F, R } from '@/theme'

export function Screen({ children, bg = C.bg }: { children: ReactNode; bg?: string }) {
  return <SafeAreaView edges={['top']} style={{ flex: 1, backgroundColor: bg }}>{children}</SafeAreaView>
}

export function H1({ children, color = C.berry }: { children: ReactNode; color?: string }) {
  return <Text style={{ fontFamily: F.display, fontSize: 30, color }}>{children}</Text>
}

export function Body({ children, style }: { children: ReactNode; style?: TextStyle }) {
  return <Text style={[{ fontFamily: F.body, fontSize: 15, color: C.berry, lineHeight: 21 }, style]}>{children}</Text>
}

type Variant = 'primary' | 'dark' | 'soft' | 'white'
const bgFor: Record<Variant, string> = { primary: C.coral, dark: C.berry, soft: C.coralSoft, white: C.white }
const fgFor: Record<Variant, string> = { primary: C.white, dark: C.white, soft: C.coralDark, white: C.berry }

export function Button({ label, variant = 'primary', style, ...rest }: { label: string; variant?: Variant; style?: ViewStyle } & PressableProps) {
  return (
    <Pressable
      accessibilityRole="button"
      style={({ pressed }) => [{ backgroundColor: bgFor[variant], borderRadius: R.pill, paddingVertical: 16, alignItems: 'center', opacity: pressed ? 0.85 : 1 }, style]}
      {...rest}>
      <Text style={{ fontFamily: F.bold, fontSize: 16, color: fgFor[variant] }}>{label}</Text>
    </Pressable>
  )
}

export function Card({ children, bg = C.white, style }: { children: ReactNode; bg?: string; style?: ViewStyle }) {
  return <View style={[{ backgroundColor: bg, borderRadius: R.card, padding: 16 }, style]}>{children}</View>
}
