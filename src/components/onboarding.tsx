import { Pressable, ScrollView, Text, View } from 'react-native'
import type { ReactNode } from 'react'
import { Screen, Button } from '@/components/ui'
import { C, F } from '@/theme'

/** Shared frame for onboarding steps: progress dots, title, body, bottom button. */
export function Step({ step, total = 6, title, sub, children, cta, onNext, disabled }: {
  step: number; total?: number; title: string; sub?: string; children?: ReactNode; cta: string; onNext: () => void; disabled?: boolean
}) {
  return (
    <Screen>
      <ScrollView contentContainerStyle={{ padding: 24, gap: 16, flexGrow: 1 }} keyboardShouldPersistTaps="handled">
        <View style={{ flexDirection: 'row', gap: 6 }}>
          {Array.from({ length: total }).map((_, i) => (
            <View key={i} style={{ flex: 1, height: 6, borderRadius: 3, backgroundColor: i < step ? C.coral : C.coralSoft }} />
          ))}
        </View>
        <Text style={{ fontFamily: F.display, fontSize: 28, color: C.berry, marginTop: 8 }}>{title}</Text>
        {sub ? <Text style={{ fontFamily: F.body, fontSize: 15, color: C.muted, lineHeight: 21 }}>{sub}</Text> : null}
        <View style={{ gap: 10 }}>{children}</View>
        <View style={{ flex: 1 }} />
        <Button label={cta} onPress={onNext} disabled={disabled} style={{ opacity: disabled ? 0.5 : 1 }} />
      </ScrollView>
    </Screen>
  )
}

export function Choice({ label, selected, onPress, big }: { label: string; selected: boolean; onPress: () => void; big?: boolean }) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="radio"
      accessibilityState={{ selected }}
      style={{ backgroundColor: selected ? C.coral : C.white, borderRadius: 18, paddingVertical: big ? 18 : 14, paddingHorizontal: 18, borderWidth: 1.5, borderColor: selected ? C.coral : C.coralSoft }}>
      <Text style={{ fontFamily: F.bold, fontSize: big ? 18 : 16, color: selected ? C.white : C.berry }}>{label}</Text>
    </Pressable>
  )
}

export function Stepper({ label, value, onChange, min, max, unit }: { label: string; value: number; onChange: (n: number) => void; min: number; max: number; unit: string }) {
  const btn = { width: 44, height: 44, borderRadius: 22, backgroundColor: C.coralSoft, alignItems: 'center', justifyContent: 'center' } as const
  return (
    <View style={{ backgroundColor: C.white, borderRadius: 18, padding: 14, flexDirection: 'row', alignItems: 'center' }}>
      <Text style={{ fontFamily: F.semi, color: C.berry, flex: 1 }}>{label}</Text>
      <Pressable style={btn} onPress={() => onChange(Math.max(min, value - 1))}><Text style={{ fontFamily: F.bold, fontSize: 20, color: C.coralDark }}>–</Text></Pressable>
      <Text style={{ fontFamily: F.display, fontSize: 20, color: C.berry, width: 76, textAlign: 'center' }}>{value} {unit}</Text>
      <Pressable style={btn} onPress={() => onChange(Math.min(max, value + 1))}><Text style={{ fontFamily: F.bold, fontSize: 20, color: C.coralDark }}>+</Text></Pressable>
    </View>
  )
}
