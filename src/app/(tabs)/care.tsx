// 16 Period Care hub + 14 Calendar + 21 Insights + 17–20 relief cards + 22 Learn Hub
import { useCallback, useState } from 'react'
import { Pressable, ScrollView, Text, View } from 'react-native'
import { router, useFocusEffect } from 'expo-router'
import { Flame, Smile, GlassWater, Dumbbell, MessageCircleHeart, Plus, Minus, PencilLine, Stethoscope } from 'lucide-react-native'
import { Screen, H1, Body, Card, Button } from '@/components/ui'
import { CycleCare } from '@/components/illustrations'
import { CycleCalendar } from '@/components/CycleCalendar'
import { ARTICLES } from '@/data/articles'
import { useLang, type Key } from '@/lib/i18n'

import { getLogs, averageCycle, insightFlags, type Logs, getEffectiveCycle } from '@/lib/logs'
import type { CycleSettings } from '@/lib/cycle'
import { C, F } from '@/theme'

const crampTips = [
  'Hot water bag on the lower belly for 15–20 minutes.',
  "Gentle stretches: child's pose, knees-to-chest, cat-cow.",
  'Warm water or ginger tea; less salt and caffeine on heavy days.',
  'A pain-relief tablet from the chemist can help — follow the label.',
]

export default function Care() {
  const { t } = useLang()
  const [settings, setSettings] = useState<CycleSettings | null>(null)
  const [logs, setLogs] = useState<Logs>({})
  const [glasses, setGlasses] = useState(0)
  const [open, setOpen] = useState<string | null>(null)
  const goal = 8

  // Reload when coming back from Log Today.
  useFocusEffect(useCallback(() => {
    getEffectiveCycle().then(setSettings)
    getLogs().then(setLogs)
  }, []))

  const avg = averageCycle(logs)
  const flags = insightFlags(logs)

  return (
    <Screen>
      <ScrollView contentContainerStyle={{ padding: 20, gap: 14 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <View style={{ flex: 1, gap: 6 }}>
            <H1>{t('care_title')}</H1>
            <Button label={`✎  ${t('log_today')}`} onPress={() => router.push('/log')} style={{ paddingVertical: 12 }} />
          </View>
          <CycleCare size={130} />
        </View>

        {settings && <CycleCalendar settings={settings} logs={logs} />}

        <Card style={{ gap: 6 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <PencilLine color={C.lilacInk} size={20} />
            <Text style={{ fontFamily: F.bold, color: C.berry, fontSize: 16, flex: 1 }}>{t('insights')}</Text>
            <Text style={{ fontFamily: F.display, color: C.coral, fontSize: 20 }}>{avg ? `${avg} ${t('days')}` : '—'}</Text>
          </View>
          <Body style={{ color: C.muted }}>{avg ? t('avg_cycle') : t('not_enough')}</Body>
          {flags.map((f) => (
            <View key={f} style={{ flexDirection: 'row', gap: 8, backgroundColor: C.coralSoft, borderRadius: 14, padding: 10 }}>
              <Stethoscope color={C.coralDark} size={18} />
              <Body style={{ color: C.coralDark, flex: 1 }}>{t(`flag_${f}` as Key)}</Body>
            </View>
          ))}
        </Card>

        <Pressable onPress={() => router.push('/ask')}>
          <Card bg={C.lilac} style={{ flexDirection: 'row', gap: 12, alignItems: 'center' }}>
            <MessageCircleHeart color={C.lilacInk} size={28} />
            <View style={{ flex: 1 }}>
              <Text style={{ fontFamily: F.bold, color: C.lilacInk, fontSize: 16 }}>{t('ask')}</Text>
              <Body style={{ color: C.lilacInk }}>Private · Adaption AI · 6 languages</Body>
            </View>
          </Card>
        </Pressable>

        <Section id="cramps" open={open} setOpen={setOpen} title={t('cramp_relief')} Icon={Flame} bg={C.coralSoft} fg={C.coralDark}>
          <Body style={{ color: C.coralDark }}>Why it hurts: your uterus squeezes to shed its lining, pushed by chemicals called prostaglandins.</Body>
          {crampTips.map((c) => <Body key={c} style={{ color: C.coralDark }}>• {c}</Body>)}
          <Body style={{ color: C.coralDark, fontFamily: F.bold }}>See a doctor if you soak a pad every hour, feel faint, or pain stops your daily life.</Body>
        </Section>

        <Section id="mood" open={open} setOpen={setOpen} title={t('mood_swings')} Icon={Smile} bg={C.butter} fg={C.butterInk}>
          <Body style={{ color: C.butterInk }}>Before a period, hormones drop and can bring low mood or irritation. It's real, not "drama".</Body>
          <Body style={{ color: C.butterInk }}>• 10-minute walk in daylight  • Talk to a friend  • Sleep a little earlier</Body>
          <Body style={{ color: C.butterInk }}>Feeling very low for weeks? Tele-MANAS 14416 (free, 24×7).</Body>
        </Section>

        <Card bg={C.mint} style={{ gap: 10 }}>
          <View style={{ flexDirection: 'row', gap: 8, alignItems: 'center' }}>
            <GlassWater color={C.mintInk} size={24} />
            <Text style={{ fontFamily: F.bold, color: C.mintInk, fontSize: 16, flex: 1 }}>{t('water_today')}</Text>
            <Text style={{ fontFamily: F.display, color: C.mintInk, fontSize: 22 }}>{glasses}/{goal}</Text>
          </View>
          <View style={{ flexDirection: 'row', gap: 6 }}>
            {Array.from({ length: goal }).map((_, i) => (
              <View key={i} style={{ flex: 1, height: 10, borderRadius: 5, backgroundColor: i < glasses ? C.mintInk : 'rgba(18,121,94,0.18)' }} />
            ))}
          </View>
          <View style={{ flexDirection: 'row', gap: 10 }}>
            <Round onPress={() => setGlasses(Math.max(0, glasses - 1))}><Minus color={C.mintInk} /></Round>
            <Round onPress={() => setGlasses(glasses + 1)}><Plus color={C.mintInk} /></Round>
          </View>
        </Card>

        <Section id="move" open={open} setOpen={setOpen} title={t('move')} Icon={Dumbbell} bg={C.white} fg={C.berry}>
          <Body>🩸 {t('phase_period')}: walking, gentle yoga</Body>
          <Body>🌱 {t('phase_follicular')}: cardio, dance</Body>
          <Body>🌕 {t('phase_ovulation')}: strength training</Body>
          <Body>🍂 {t('phase_luteal')}: pilates, stretching</Body>
        </Section>

        <Text style={{ fontFamily: F.display, fontSize: 22, color: C.berry, marginTop: 6 }}>{t('learn')}</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 10 }}>
          {ARTICLES.map((a) => (
            <Pressable key={a.id} onPress={() => router.push({ pathname: '/learn/[id]', params: { id: a.id } })}
              style={{ width: 150, backgroundColor: C.white, borderRadius: 20, padding: 14, gap: 8 }}>
              <Text style={{ fontSize: 30 }}>{a.emoji}</Text>
              <Text style={{ fontFamily: F.bold, color: C.berry }} numberOfLines={2}>{a.title}</Text>
              <Text style={{ fontFamily: F.body, color: C.muted, fontSize: 12 }}>{a.minutes} min · {t('read')}</Text>
            </Pressable>
          ))}
        </ScrollView>

        <Body style={{ color: C.muted, fontSize: 12 }}>{t('not_medical')}</Body>
      </ScrollView>
    </Screen>
  )
}

function Section({ id, open, setOpen, title, Icon, bg, fg, children }: { id: string; open: string | null; setOpen: (v: string | null) => void; title: string; Icon: typeof Flame; bg: string; fg: string; children: React.ReactNode }) {
  const isOpen = open === id
  return (
    <Pressable onPress={() => setOpen(isOpen ? null : id)}>
      <Card bg={bg} style={{ gap: 8 }}>
        <View style={{ flexDirection: 'row', gap: 8, alignItems: 'center' }}>
          <Icon color={fg} size={24} />
          <Text style={{ fontFamily: F.bold, color: fg, fontSize: 16, flex: 1 }}>{title}</Text>
          <Text style={{ color: fg, fontFamily: F.bold, fontSize: 18 }}>{isOpen ? '–' : '+'}</Text>
        </View>
        {isOpen && children}
      </Card>
    </Pressable>
  )
}

function Round({ onPress, children }: { onPress: () => void; children: React.ReactNode }) {
  return <Pressable onPress={onPress} style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center' }}>{children}</Pressable>
}
