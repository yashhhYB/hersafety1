import { useEffect, useRef, useState } from 'react'
import { Pressable, Text, View } from 'react-native'
import { router, useLocalSearchParams } from 'expo-router'
import * as Haptics from 'expo-haptics'
import { Screen, Button, Body } from '@/components/ui'
import { C, F } from '@/theme'
import { useLang } from '@/lib/i18n'

// Hold the button 1 s (or shake 3×) → 3-2-1 countdown with Cancel → SOS Active.
export default function Sos() {
  const { auto } = useLocalSearchParams<{ auto?: string }>()
  const { t } = useLang()
  const [n, setN] = useState<number | null>(null)
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => { if (auto === '1' && n === null) setN(3) }, [auto])

  useEffect(() => {
    if (n === null) return
    if (n === 0) { setN(null); router.push('/sos-active'); return }
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy)
    timer.current = setTimeout(() => setN(n - 1), 1000)
    return () => { if (timer.current) clearTimeout(timer.current) }
  }, [n])

  return (
    <Screen bg={C.berry}>
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24, gap: 28 }}>
        {n === null ? (
          <>
            <Text style={{ fontFamily: F.display, fontSize: 28, color: '#fff', textAlign: 'center' }}>{t('hold_sos')}</Text>
            <Pressable
              onLongPress={() => setN(3)}
              delayLongPress={800}
              accessibilityLabel="Hold for SOS"
              style={({ pressed }) => ({
                width: 230, height: 230, borderRadius: 115, backgroundColor: C.coral, alignItems: 'center', justifyContent: 'center',
                borderWidth: 22, borderColor: pressed ? 'rgba(255,90,121,0.6)' : 'rgba(255,90,121,0.25)',
              })}>
              <Text style={{ fontFamily: F.display, fontSize: 48, color: '#fff' }}>SOS</Text>
            </Pressable>
            <Body style={{ color: '#fff', opacity: 0.8, textAlign: 'center' }}>{t('shake_hint')}</Body>
          </>
        ) : (
          <>
            <Body style={{ color: '#fff' }}>{t('alerting_in')}</Body>
            <Text style={{ fontFamily: F.display, fontSize: 140, color: '#fff' }}>{n}</Text>
            <Button label={t('cancel_ok')} variant="white" style={{ alignSelf: 'stretch' }} onPress={() => setN(null)} />
          </>
        )}
      </View>
    </Screen>
  )
}
