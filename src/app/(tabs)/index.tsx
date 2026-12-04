import { useCallback, useState } from 'react'
import { ScrollView, Text, View, Pressable } from 'react-native'
import { router, useFocusEffect } from 'expo-router'
import Svg, { Circle } from 'react-native-svg'
import { Siren, MapPin, MessageCircleHeart, Phone, Footprints, Settings as Gear, Sparkles } from 'lucide-react-native'
import { useLang, type Key } from '@/lib/i18n'
import { Screen, H1, Body, Card } from '@/components/ui'
import { HeroShield } from '@/components/illustrations'
import { cycleDay, phaseFor, daysUntilNextPeriod, clampLength, type CycleSettings } from '@/lib/cycle'
import { getProfile, type LifeStage } from '@/lib/storage'
import { call } from '@/lib/sos'
import { C, F } from '@/theme'
import { getEffectiveCycle } from '@/lib/logs'

const tipFor = {
  period: 'Warm compress + gentle stretches ease cramps. Drink water and rest.',
  follicular: 'Energy is rising — great days for cardio or a dance class.',
  ovulation: 'You may feel most confident now. Strength workouts feel easier.',
  luteal: 'Cravings and mood dips are normal. Try iron-rich foods and early sleep.',
} as const

export default function Home() {
  const { t } = useLang()
  const [s, setS] = useState<CycleSettings | null>(null)
  const [stage, setStage] = useState<LifeStage>('young')
  useFocusEffect(useCallback(() => {
    getEffectiveCycle().then(setS)
    getProfile().then((p) => p && setStage(p.lifeStage))
  }, []))
  if (!s) return <Screen><View /></Screen>

  const today = new Date().toISOString().slice(0, 10)
  const day = cycleDay(s, today)
  const len = clampLength(s.cycleLength)
  const phase = phaseFor(s, today)
  const next = daysUntilNextPeriod(s, today)
  const r = 92
  const circ = 2 * Math.PI * r
  const noCycle = stage === 'pregnant' || stage === 'menopause'
  const mode: Record<LifeStage, [Key, Key] | null> = {
    teen: ['mode_teen_t', 'mode_teen_b'], ttc: ['mode_ttc_t', 'mode_ttc_b'], pregnant: ['mode_preg_t', 'mode_preg_b'],
    postpartum: ['mode_post_t', 'mode_post_b'], menopause: ['mode_meno_t', 'mode_meno_b'], young: null, married: null,
  }
  const m = mode[stage]
  const hour = new Date().getHours()
  const lateNight = hour >= 20 || hour < 5

  return (
    <Screen>
      <ScrollView contentContainerStyle={{ padding: 20, gap: 16 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <View style={{ flex: 1, gap: 4 }}>
            <H1>{t('hello')}</H1>
            <Pressable onPress={() => router.push('/log')} style={{ alignSelf: 'flex-start', backgroundColor: C.coralSoft, borderRadius: 999, paddingHorizontal: 14, paddingVertical: 8 }}>
              <Text style={{ fontFamily: F.bold, color: C.coralDark }}>✎ {t('log_today')}</Text>
            </Pressable>
          </View>
          <View>
            <HeroShield size={110} />
            <Pressable onPress={() => router.push('/settings')} accessibilityLabel={t('settings')} style={{ position: 'absolute', right: 0, top: 0, backgroundColor: C.white, borderRadius: 20, padding: 8 }}>
              <Gear color={C.berry} size={20} />
            </Pressable>
          </View>
        </View>

        {m && (
          <Card bg={stage === 'pregnant' ? C.lilac : C.butter} style={{ gap: 6 }}>
            <View style={{ flexDirection: 'row', gap: 8, alignItems: 'center' }}>
              <Sparkles color={stage === 'pregnant' ? C.lilacInk : C.butterInk} size={20} />
              <Text style={{ fontFamily: F.bold, fontSize: 16, color: stage === 'pregnant' ? C.lilacInk : C.butterInk }}>{t(m[0])}</Text>
            </View>
            <Body style={{ color: stage === 'pregnant' ? C.lilacInk : C.butterInk }}>{t(m[1])}</Body>
          </Card>
        )}

        {lateNight && (
          <Card bg={C.berry} style={{ gap: 10 }}>
            <Text style={{ fontFamily: F.bold, fontSize: 16, color: '#fff' }}>🌙 {t('night_t')}</Text>
            <Body style={{ color: '#fff', opacity: 0.85 }}>{t('night_b')}</Body>
            <View style={{ flexDirection: 'row', gap: 10 }}>
              <Pressable onPress={() => router.push('/safewalk')} style={{ flex: 1, backgroundColor: C.coral, borderRadius: 999, paddingVertical: 12, alignItems: 'center' }}><Text style={{ fontFamily: F.bold, color: '#fff' }}>{t('safewalk')}</Text></Pressable>
              <Pressable onPress={() => router.push('/fake-call')} style={{ flex: 1, backgroundColor: 'rgba(255,255,255,0.15)', borderRadius: 999, paddingVertical: 12, alignItems: 'center' }}><Text style={{ fontFamily: F.bold, color: '#fff' }}>{t('fake_call')}</Text></Pressable>
            </View>
          </Card>
        )}

        {!noCycle && <Card bg={C.coral} style={{ alignItems: 'center', paddingVertical: 24 }}>
          <View style={{ width: 220, height: 220, alignItems: 'center', justifyContent: 'center' }}>
            <Svg width={220} height={220} style={{ position: 'absolute', transform: [{ rotate: '-90deg' }] }}>
              <Circle cx={110} cy={110} r={r} stroke="rgba(255,255,255,0.25)" strokeWidth={16} fill="none" />
              <Circle cx={110} cy={110} r={r} stroke="#fff" strokeWidth={16} fill="none" strokeLinecap="round" strokeDasharray={`${(day / len) * circ} ${circ}`} />
            </Svg>
            <Text style={{ fontFamily: F.semi, color: '#fff', opacity: 0.9 }}>{t('cycle_day')}</Text>
            <Text style={{ fontFamily: F.display, fontSize: 64, color: '#fff' }}>{day}</Text>
            <Text style={{ fontFamily: F.semi, color: '#fff' }}>{t(`phase_${phase}` as Key)}</Text>
          </View>
          <Text style={{ fontFamily: F.bold, color: '#fff', marginTop: 8 }}>
            {next === 0 ? t('period_today') : t('period_in', { n: next })}
          </Text>
        </Card>}

        {!noCycle && <Card bg={C.butter}>
          <Text style={{ fontFamily: F.bold, color: C.butterInk }}>{t('todays_tip')}</Text>
          <Body style={{ color: C.butterInk }}>{tipFor[phase]}</Body>
        </Card>}

        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>
          <Tile bg={C.berry} fg="#fff" label={t('tab_sos')} Icon={Siren} onPress={() => router.navigate('/sos')} />
          <Tile bg={C.mint} fg={C.mintInk} label={t('nearby_help')} Icon={MapPin} onPress={() => router.navigate('/safety')} />
          <Tile bg={C.lilac} fg={C.lilacInk} label={t('ask')} Icon={MessageCircleHeart} onPress={() => router.push('/ask')} />
          <Tile bg={C.coralSoft} fg={C.coralDark} label={t('call_181')} Icon={Phone} onPress={() => call('181')} />
          <Tile bg={C.white} fg={C.berry} label={t('safewalk')} Icon={Footprints} onPress={() => router.push('/safewalk')} />
        </View>
      </ScrollView>
    </Screen>
  )
}

function Tile({ bg, fg, label, Icon, onPress }: { bg: string; fg: string; label: string; Icon: typeof Siren; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} style={{ backgroundColor: bg, borderRadius: 20, padding: 16, width: '47.5%', gap: 10 }}>
      <Icon color={fg} size={26} strokeWidth={2} />
      <Text style={{ fontFamily: F.bold, color: fg, fontSize: 15 }}>{label}</Text>
    </Pressable>
  )
}
