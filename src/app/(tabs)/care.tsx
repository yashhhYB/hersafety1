// Period care — design v3 "PeriodCare" artboard: title + phase line, 4-segment phase bar, 2×2 tinted topic cards,
// hygiene check, learn chips; then calendar, Relief for today, Ask-about-today, insights (kept from v2).
import { useCallback, useState } from 'react'
import { Pressable, ScrollView, Text, View } from 'react-native'
import { router, useFocusEffect, type Href } from 'expo-router'
import { Flame, Smile, Droplet, Activity, Heart, Sparkles, MessageCircleHeart, Stethoscope, PencilLine } from 'lucide-react-native'
import { Screen, Card, Small, Label, Body, SectionTitle, TAB_CLEARANCE } from '@/components/ui'
import { StretchPose, BreatheCalm, WalkSun, HeatComfort, StrengthPose } from '@/components/illustrations'
import { CycleCalendar } from '@/components/CycleCalendar'
import { ARTICLES } from '@/data/articles'
import { suggest, type Routine, type Art } from '@/data/relief'
import { useLang, type Key } from '@/lib/i18n'
import { getLogs, averageCycle, insightFlags, type Logs, type DayLog, getEffectiveCycle } from '@/lib/logs'
import { cycleDay, phaseFor, type CycleSettings, type Phase } from '@/lib/cycle'
import { scheduleHygieneReminder } from '@/lib/reminders'
import { useBreakpoint } from '@/lib/responsive'
import { C, F, T, TINT } from '@/theme'

const ART: Record<Art, (p: { size?: number }) => React.JSX.Element> = { stretch: StretchPose, breathe: BreatheCalm, walk: WalkSun, heat: HeatComfort, strength: StrengthPose }
const PHASES: { p: Phase; color: string; k: Key }[] = [
  { p: 'period', color: '#FFC2CE', k: 'phase_period' }, { p: 'follicular', color: '#BDEBDD', k: 'phase_follicular' },
  { p: 'ovulation', color: '#8E76FF', k: 'phase_ovulation' }, { p: 'luteal', color: '#FFE7A3', k: 'phase_luteal' },
]
const WATER_GOAL = 8

export default function Care() {
  const { t } = useLang()
  const { pad } = useBreakpoint()
  const [settings, setSettings] = useState<CycleSettings | null>(null)
  const [logs, setLogs] = useState<Logs>({})
  const [reminded, setReminded] = useState(false)
  const date = new Date().toISOString().slice(0, 10)
  const today: DayLog | undefined = logs[date]
  const water = today?.water ?? 0

  useFocusEffect(useCallback(() => {
    getEffectiveCycle().then(setSettings)
    getLogs().then(setLogs)
  }, []))

  const phase = settings ? phaseFor(settings, date) : 'follicular'
  const day = settings ? cycleDay(settings, date) : 1
  const avg = averageCycle(logs)
  const flags = insightFlags(logs)
  const picks = suggest({ cramps: today?.cramps, mood: today?.mood, symptoms: today?.symptoms, phase, hour: new Date().getHours() })

  return (
    <Screen>
      <ScrollView contentContainerStyle={{ paddingHorizontal: pad, paddingTop: 8, gap: 16, paddingBottom: TAB_CLEARANCE }}>
        <View style={{ gap: 4 }}>
          <Text style={{ fontFamily: F.display, fontSize: 30, color: C.berry }}>{t('care_title')}</Text>
          <Text style={{ fontFamily: F.semi, fontSize: 13, color: C.muted }}>{t('care_sub', { phase: t(`phase_${phase}` as Key), n: day })}</Text>
        </View>

        {/* Phase bar */}
        <View style={{ flexDirection: 'row', gap: 6 }}>
          {PHASES.map((ph) => (
            <View key={ph.p} style={{ flex: 1, gap: 5 }}>
              <View style={{ height: 8, borderRadius: 4, backgroundColor: ph.color }} />
              <Text numberOfLines={1} style={{ fontFamily: ph.p === phase ? F.bold : F.semi, fontSize: 11, color: ph.p === phase ? '#4B36B8' : C.muted }}>{t(ph.k)}</Text>
            </View>
          ))}
        </View>

        {/* 2×2 topic cards */}
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>
          <Topic bg={C.coralSoft} ink={C.coralDark} Icon={Flame} title={t('cramp_relief')} sub={t('cramp_relief_sub')} onPress={() => router.push('/care-topic?t=cramps' as Href)} />
          <Topic bg={C.lilac} ink={C.lilacInk} Icon={Smile} title={t('mood_swings')} sub={t('mood_swings_sub')} onPress={() => router.push('/care-topic?t=mood' as Href)} />
          <Topic bg={C.mint} ink={C.mintInk} Icon={Droplet} title={t('water')} sub={t('water_sub', { n: water })} onPress={() => router.push('/care-topic?t=water' as Href)} />
          <Topic bg={C.butter} ink={C.butterInk} Icon={Activity} title={t('move')} sub={t('move_sub')} onPress={() => router.push('/care-topic?t=move' as Href)} />
        </View>

        {/* Hygiene check */}
        <Card style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 14 }}>
          <View style={{ width: 40, height: 40, borderRadius: 12, backgroundColor: C.coralSoft, alignItems: 'center', justifyContent: 'center' }}><Heart color={C.coralDark} size={20} /></View>
          <View style={{ flex: 1, gap: 2 }}>
            <Text style={{ fontFamily: F.bold, fontSize: 14, color: C.berry }}>{t('hygiene_t')}</Text>
            <Text style={{ fontFamily: F.body, fontSize: 12, color: C.muted }}>{t('hygiene_b')}</Text>
          </View>
          <Pressable onPress={async () => { await scheduleHygieneReminder(); setReminded(true) }} hitSlop={6} accessibilityRole="button" style={{ backgroundColor: reminded ? C.mint : C.berry, borderRadius: 14, paddingHorizontal: 12, paddingVertical: 9 }}>
            <Text style={{ fontFamily: F.bold, fontSize: 12, color: reminded ? C.mintInk : C.white }}>{reminded ? '✓' : t('remind_me')}</Text>
          </Pressable>
        </Card>

        {/* Learn chips */}
        <View style={{ gap: 10 }}>
          <Text style={{ fontFamily: F.bold, fontSize: 15, color: C.berry }}>{t('learn_stage')}</Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
            {ARTICLES.map((a, i) => (
              <Pressable key={a.id} hitSlop={4} accessibilityRole="button" onPress={() => router.push({ pathname: '/learn/[id]', params: { id: a.id } })}
                style={{ backgroundColor: i === 0 ? C.berry : C.white, borderRadius: 16, paddingHorizontal: 12, paddingVertical: 8, borderWidth: 1.5, borderColor: i === 0 ? C.berry : '#EEDFE4' }}>
                <Text style={{ fontFamily: i === 0 ? F.bold : F.semi, fontSize: 12, color: i === 0 ? C.white : C.berry }}>{a.title}</Text>
              </Pressable>
            ))}
          </View>
        </View>

        {settings && <CycleCalendar settings={settings} logs={logs} />}

        {/* Relief for today */}
        <SectionTitle title={t('relief_today')} />
        <Small style={{ marginTop: -8 }}>{today ? t('relief_sub') : t('log_today')}</Small>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 10, paddingRight: 8 }}>
          {picks.map((r) => <RoutineCard key={r.id} r={r} />)}
        </ScrollView>

        {/* Ask about today */}
        <Pressable onPress={() => router.push('/ask?today=1' as Href)} accessibilityRole="button">
          <Card bg={C.lilac} style={{ flexDirection: 'row', gap: 12, alignItems: 'center' }}>
            <View style={{ width: 44, height: 44, borderRadius: 16, backgroundColor: C.white, alignItems: 'center', justifyContent: 'center' }}><Sparkles color={C.lilacInk} size={22} /></View>
            <View style={{ flex: 1 }}>
              <Label color={C.lilacInk}>{t('ask_today')}</Label>
              <Small color={C.lilacInk}>{t('ask_ctx')}</Small>
            </View>
            <MessageCircleHeart color={C.lilacInk} size={22} />
          </Card>
        </Pressable>

        {/* Insights */}
        <Card style={{ gap: 6 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <PencilLine color={C.lilacInk} size={20} />
            <Label style={{ flex: 1 }}>{t('insights')}</Label>
            <Text style={{ fontFamily: F.display, color: C.coral, fontSize: 20 }}>{avg ? `${avg} ${t('days')}` : '—'}</Text>
          </View>
          <Body muted>{avg ? t('avg_cycle') : t('not_enough')}</Body>
          {flags.map((f) => (
            <View key={f} style={{ flexDirection: 'row', gap: 8, backgroundColor: C.coralSoft, borderRadius: 14, padding: 10 }}>
              <Stethoscope color={C.coralDark} size={18} />
              <Body style={{ color: C.coralDark, flex: 1 }}>{t(`flag_${f}` as Key)}</Body>
            </View>
          ))}
        </Card>
        <Small>{t('not_medical')}</Small>
      </ScrollView>
    </Screen>
  )
}

function Topic({ bg, ink, Icon, title, sub, onPress }: { bg: string; ink: string; Icon: typeof Flame; title: string; sub: string; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={title}
      style={({ pressed }) => ({ width: '47.5%', backgroundColor: bg, borderRadius: 24, padding: 16, gap: 10, minHeight: 150, transform: [{ scale: pressed ? 0.97 : 1 }] })}>
      <View style={{ width: 44, height: 44, borderRadius: 14, backgroundColor: C.white, alignItems: 'center', justifyContent: 'center' }}><Icon color={ink} size={22} /></View>
      <Text style={{ fontFamily: F.bold, fontSize: 16, color: C.berry }}>{title}</Text>
      <Text style={{ fontFamily: F.body, fontSize: 12, lineHeight: 17, color: C.muted }}>{sub}</Text>
    </Pressable>
  )
}

function RoutineCard({ r }: { r: Routine }) {
  const { t } = useLang()
  const Art = ART[r.art]
  const { bg, ink } = TINT[r.tint]
  const fg = r.tint === 'berry' ? C.white : ink
  return (
    <Pressable onPress={() => router.push(`/relief?id=${r.id}` as Href)} accessibilityRole="button" accessibilityLabel={r.title}
      style={({ pressed }) => ({ width: 220, backgroundColor: bg, borderRadius: 22, padding: 14, gap: 8, transform: [{ scale: pressed ? 0.97 : 1 }] })}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <View style={{ backgroundColor: 'rgba(255,255,255,0.55)', borderRadius: 999, paddingHorizontal: 8, paddingVertical: 3 }}>
          <Text style={{ fontFamily: F.bold, fontSize: T.tiny, color: r.tint === 'berry' ? C.berry : ink }}>{t('relief_min', { n: r.minutes })}</Text>
        </View>
        <Art size={72} />
      </View>
      <Text style={{ fontFamily: F.bold, color: fg, fontSize: T.h3 }} numberOfLines={2}>{r.title}</Text>
      <Text style={{ fontFamily: F.body, color: fg, fontSize: T.small, opacity: 0.85 }} numberOfLines={3}>{r.why}</Text>
    </Pressable>
  )
}
