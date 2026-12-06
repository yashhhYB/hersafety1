// Become a guardian — design v3 artboard: 5 steps with progress bars, "Built on trust" card, CTA. Demo progression on-device.
import { useEffect, useState } from 'react'
import { Pressable, ScrollView, Text, View } from 'react-native'
import AsyncStorage from '@react-native-async-storage/async-storage'
import { IdCard, Camera, GraduationCap, HandHeart, Clock, Check } from 'lucide-react-native'
import { Screen, BackButton, Cta } from '@/components/ui'
import { useLang, type Key } from '@/lib/i18n'
import { useBreakpoint } from '@/lib/responsive'
import { C, F } from '@/theme'

const KEY = 'hs.guardian.step'
const STEPS: { Icon: typeof IdCard; t: Key; b: Key }[] = [
  { Icon: IdCard, t: 'bg_id', b: 'bg_id_b' }, { Icon: Camera, t: 'bg_selfie', b: 'bg_selfie_b' }, { Icon: GraduationCap, t: 'bg_train', b: 'bg_train_b' },
  { Icon: HandHeart, t: 'bg_pledge', b: 'bg_pledge_b' }, { Icon: Clock, t: 'bg_hours', b: 'bg_hours_b' },
]

export default function BecomeGuardian() {
  const { t } = useLang()
  const { pad } = useBreakpoint()
  const [step, setStep] = useState(0) // number of completed steps
  useEffect(() => { AsyncStorage.getItem(KEY).then((v) => setStep(Number(v ?? 0))) }, [])
  async function next() { const n = Math.min(5, step + 1); setStep(n); await AsyncStorage.setItem(KEY, String(n)) }

  return (
    <Screen>
      <ScrollView contentContainerStyle={{ padding: pad, gap: 14, paddingBottom: 40, flexGrow: 1 }}>
        <BackButton />
        <View style={{ gap: 4 }}>
          <Text style={{ fontFamily: F.display, fontSize: 28, color: C.berry }}>{t('g_become')}</Text>
          <Text style={{ fontFamily: F.body, fontSize: 13, lineHeight: 19, color: C.muted }}>{t('bg_sub')}</Text>
        </View>
        <View style={{ flexDirection: 'row', gap: 6 }}>
          {STEPS.map((_, i) => <View key={i} style={{ flex: 1, height: 6, borderRadius: 3, backgroundColor: i < step ? C.coral : i === step ? '#FFC2CE' : '#F0E3E8' }} />)}
        </View>
        <View style={{ gap: 8 }}>
          {STEPS.map((s, i) => {
            const done = i < step, now = i === step
            return (
              <View key={s.t} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: now ? C.coralSoft : C.white, borderRadius: 18, paddingVertical: 11, paddingHorizontal: 14, borderWidth: now ? 1.5 : 0, borderColor: C.coral, opacity: !done && !now ? 0.7 : 1 }}>
                <View style={{ width: 38, height: 38, borderRadius: 12, backgroundColor: done ? C.mint : now ? C.coral : '#F3EEF1', alignItems: 'center', justifyContent: 'center' }}>
                  {done ? <Check color={C.mintInk} size={20} /> : <s.Icon color={now ? '#fff' : C.muted} size={20} />}
                </View>
                <View style={{ flex: 1, gap: 1 }}>
                  <Text style={{ fontFamily: F.bold, fontSize: 14, color: C.berry }}>{t(s.t)}</Text>
                  <Text style={{ fontFamily: F.body, fontSize: 12, color: now ? '#5E3346' : C.muted }}>{t(s.b)}</Text>
                </View>
                {now && <Text style={{ fontFamily: F.bold, fontSize: 11, color: '#9E1F42' }}>{t('now_tag')}</Text>}
                {done && <Text style={{ fontFamily: F.bold, fontSize: 11, color: C.mintInk }}>{t('done_tag')}</Text>}
              </View>
            )
          })}
        </View>
        <View style={{ backgroundColor: C.berry, borderRadius: 20, paddingVertical: 14, paddingHorizontal: 16, gap: 6 }}>
          <Text style={{ fontFamily: F.bold, fontSize: 13, color: '#FFD66B' }}>{t('bg_trust')}</Text>
          <Text style={{ fontFamily: F.body, fontSize: 12, lineHeight: 18, color: '#E3DBF0' }}>{t('bg_trust_b')}</Text>
        </View>
        <View style={{ flex: 1 }} />
        {step < 5 ? <Cta label={t('bg_cta', { n: step + 1 })} onPress={next} /> : (
          <Pressable style={{ backgroundColor: C.mint, borderRadius: 28, paddingVertical: 16, alignItems: 'center' }}><Text style={{ fontFamily: F.bold, fontSize: 16, color: C.mintInk }}>✓ {t('gn_applied')}</Text></Pressable>
        )}
      </ScrollView>
    </Screen>
  )
}
