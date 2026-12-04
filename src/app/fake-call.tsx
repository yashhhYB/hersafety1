import { useEffect, useState } from 'react'
import { Pressable, Text, View } from 'react-native'
import { router } from 'expo-router'
import * as Haptics from 'expo-haptics'
import * as Speech from 'expo-speech'
import { Phone, PhoneOff } from 'lucide-react-native'
import { Screen, Button, Body } from '@/components/ui'
import { C, F } from '@/theme'

// Fake incoming call to get out of an uncomfortable situation.
export default function FakeCall() {
  const [stage, setStage] = useState<'pick' | 'waiting' | 'ringing' | 'talking'>('pick')

  useEffect(() => {
    if (stage !== 'ringing') return
    const t = setInterval(() => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning), 1200)
    return () => clearInterval(t)
  }, [stage])

  function start(seconds: number) {
    setStage('waiting')
    setTimeout(() => setStage('ringing'), seconds * 1000)
  }
  function answer() {
    setStage('talking')
    Speech.speak('Hi, where are you? I am waiting outside. Come now, I will stay on the call.', { language: 'en-IN', rate: 0.95 })
  }
  function end() { Speech.stop(); router.back() }

  if (stage === 'pick' || stage === 'waiting') {
    return (
      <Screen>
        <View style={{ flex: 1, padding: 24, justifyContent: 'center', gap: 14 }}>
          <Text style={{ fontFamily: F.display, fontSize: 28, color: C.berry }}>Fake call</Text>
          <Body style={{ color: C.muted }}>{stage === 'waiting' ? 'Your call is coming… you can lock the screen.' : '"Aai" will call you after:'}</Body>
          {stage === 'pick' && [10, 60, 300].map((s) => <Button key={s} variant="soft" label={s < 60 ? `${s} seconds` : `${s / 60} minute${s > 60 ? 's' : ''}`} onPress={() => start(s)} />)}
          <Button label="Close" variant="white" onPress={() => router.back()} />
        </View>
      </Screen>
    )
  }

  return (
    <Screen bg={C.berry}>
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'space-between', paddingVertical: 80 }}>
        <View style={{ alignItems: 'center', gap: 6 }}>
          <Text style={{ fontFamily: F.semi, color: '#fff', opacity: 0.7 }}>{stage === 'ringing' ? 'Incoming call' : '00:07'}</Text>
          <Text style={{ fontFamily: F.display, fontSize: 40, color: '#fff' }}>Aai</Text>
          <Text style={{ fontFamily: F.body, color: '#fff', opacity: 0.7 }}>Mobile</Text>
        </View>
        <View style={{ flexDirection: 'row', gap: 70 }}>
          <Round bg="#E5484D" onPress={end}><PhoneOff color="#fff" size={30} /></Round>
          {stage === 'ringing' && <Round bg="#30A46C" onPress={answer}><Phone color="#fff" size={30} /></Round>}
        </View>
      </View>
    </Screen>
  )
}

function Round({ bg, onPress, children }: { bg: string; onPress: () => void; children: React.ReactNode }) {
  return <Pressable onPress={onPress} style={{ width: 76, height: 76, borderRadius: 38, backgroundColor: bg, alignItems: 'center', justifyContent: 'center' }}>{children}</Pressable>
}
