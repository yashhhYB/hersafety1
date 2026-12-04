// 41 Discreet Mode — a real, working calculator. Her PIN followed by "=" opens HerSafety.
import { useState } from 'react'
import { Pressable, Text, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { router, type Href } from 'expo-router'
import { evaluate, getDiscreetPin, opensApp, setUnlocked } from '@/lib/discreet'

const KEYS = [['C', '÷', '×', '⌫'], ['7', '8', '9', '-'], ['4', '5', '6', '+'], ['1', '2', '3', '='], ['0', '.']]

export default function Calculator() {
  const [expr, setExpr] = useState('')
  const [shown, setShown] = useState('0')

  async function press(k: string) {
    if (k === 'C') { setExpr(''); setShown('0'); return }
    if (k === '⌫') { const e = expr.slice(0, -1); setExpr(e); setShown(e || '0'); return }
    if (k === '=') {
      if (opensApp(expr, await getDiscreetPin())) { setUnlocked(true); setExpr(''); setShown('0'); router.replace('/' as Href); return }
      const v = evaluate(expr)
      const out = v === null ? 'Error' : String(v)
      setShown(out); setExpr(v === null ? '' : out)
      return
    }
    const e = expr + k
    setExpr(e); setShown(e)
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#111' }}>
      <View style={{ flex: 1, justifyContent: 'flex-end', padding: 24 }}>
        <Text style={{ color: '#fff', fontSize: 64, textAlign: 'right', fontWeight: '300' }} numberOfLines={1} adjustsFontSizeToFit>{shown}</Text>
      </View>
      <View style={{ padding: 12, gap: 12 }}>
        {KEYS.map((row, i) => (
          <View key={i} style={{ flexDirection: 'row', gap: 12 }}>
            {row.map((k) => {
              const op = '÷×-+='.includes(k)
              const wide = k === '0'
              return (
                <Pressable key={k} onPress={() => press(k)} accessibilityLabel={k}
                  style={({ pressed }) => ({ flex: wide ? 2.12 : 1, height: 72, borderRadius: 36, alignItems: 'center', justifyContent: 'center', backgroundColor: op ? (pressed ? '#ffb84d' : '#ff9f0a') : k === 'C' || k === '⌫' ? (pressed ? '#d4d4d2' : '#a5a5a5') : pressed ? '#737373' : '#333' })}>
                  <Text style={{ color: k === 'C' || k === '⌫' ? '#000' : '#fff', fontSize: 30 }}>{k}</Text>
                </Pressable>
              )
            })}
          </View>
        ))}
      </View>
    </SafeAreaView>
  )
}
