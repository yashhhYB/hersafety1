// Period Care hub v2 — calendar · insights · Relief for today (routines picked from the log) ·
// Ask HerSafety about today (Adaption, with anonymous context) · water · all routines · learn.
import type React from 'react'
import { useCallback, useState } from 'react'
import { Pressable, ScrollView, Text, View } from 'react-native'
import { router, useFocusEffect, type Href } from 'expo-router'
import { GlassWater, MessageCircleHeart, Plus, Minus, PencilLine, Stethoscope, Sparkles } from 'lucide-react-native'
import { Screen, H1, Body, Card, Button, SectionTitle, Small, Label, Chip } from '@/components/ui'
import { CycleCare, StretchPose, BreatheCalm, WalkSun, HeatComfort, StrengthPose } from '@/components/illustrations'
import { CycleCalendar } from '@/components/CycleCalendar'
import { ARTICLES } from '@/data/articles'
import { ROUTINES, suggest, type Routine, type ReliefTag, type Art } from '@/data/relief'
import { useLang, type Key } from '@/lib/i18n'
import { getLogs, averageCycle, insightFlags, saveLog, type Logs, type DayLog, getEffectiveCycle } from '@/lib/logs'
import { phaseFor, type CycleSettings } from '@/lib/cycle'
import { useBreakpoint } from '@/lib/responsive'
import { C, F, S, T, TINT } from '@/theme'

const ART: Record<Art, (p: { size?: number }) => React.JSX.Element> = { stretch: StretchPose, breathe: BreatheCalm, walk: WalkSun, heat: HeatComfort, strength: StrengthPose }
const FILTERS: { tag: ReliefTag | 'all'; k: Key }[] = [
  { tag: 'all', k: 'f_all' }, { tag: 'cramps', k: 'cramps' }, { tag: 'sad', k: 'mood' }, { tag: 'anxious', k: 'm_anxious' }, { tag: 'bloating', k: 'sy_bloating' },
  { tag: 'headache', k: 'sy_headache' }, { tag: 'fatigue', k: 'sy_tired' }, { tag: 'sleep', k: 'sy_sleep' }, { tag: 'move', k: 'move' },
]
const WATER_GOAL = 8

export default function Care() {
  const { t } = useLang()
  const { pad, scale, small } = useBreakpoint()
  const [settings, setSettings] = useState<CycleSettings | null>(null)
  const [logs, setLogs] = useState<Logs>({})
  const [filter, setFilter] = useState<ReliefTag | 'all'>('all')
  const date = new Date().toISOString().slice(0, 10)
  const today: DayLog | undefined = logs[date]
  const water = today?.water ?? 0

  useFocusEffect(useCallback(() => {
    getEffectiveCycle().then(setSettings)
    getLogs().then(setLogs)
  }, []))

  async function setWater(n: number) {
    const log: DayLog = { flow: today?.flow ?? 'none', cramps: today?.cramps ?? 0, mood: today?.mood, symptoms: today?.symptoms ?? [], water: Math.max(0, n) }
    setLogs({ ...logs, [date]: log }); await saveLog(date, log)
  }

  const avg = averageCycle(logs)
  const flags = insightFlags(logs)
  const phase = settings ? phaseFor(settings, date) : undefined
  const picks = suggest({ cramps: today?.cramps, mood: today?.mood, symptoms: today?.symptoms, phase, hour: new Date().getHours() })
  const all = filter === 'all' ? ROUTINES : ROUTINES.filter((r) => r.tag.includes(filter) || (filter === 'sad' && (r.tag.includes('irritable'))))

  return (
    <Screen>
      <ScrollView contentContainerStyle={{ padding: pad, gap: S.md, paddingBottom: 40 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <View style={{ flex: 1, gap: 8 }}>
            <H1>{t('care_title')}</H1>
            <Button label={`✎  ${t('log_today')}`} small onPress={() => router.push('/log')} style={{ alignSelf: 'flex-start' }} />
          </View>
          <CycleCare size={scale(120)} />
        </View>

        {settings && <CycleCalendar settings={settings} logs={logs} />}

        {/* Relief for today */}
        <SectionTitle title={t('relief_today')} />
        <Small style={{ marginTop: -6 }}>{today ? t('relief_sub') : t('log_today')}</Small>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 10, paddingRight: 8 }}>
          {picks.map((r) => <RoutineCard key={r.id} r={r} width={small ? 200 : 220} big />)}
        </ScrollView>

        {/* Ask about today — Adaption */}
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

        {/* Water */}
        <Card bg={C.mint} style={{ gap: 10 }}>
          <View style={{ flexDirection: 'row', gap: 8, alignItems: 'center' }}>
            <GlassWater color={C.mintInk} size={24} />
            <Label color={C.mintInk} style={{ flex: 1 }}>{t('water_today')}</Label>
            <Text style={{ fontFamily: F.display, color: C.mintInk, fontSize: 22 }}>{water}/{WATER_GOAL}</Text>
          </View>
          <View style={{ flexDirection: 'row', gap: 6 }}>
            {Array.from({ length: WATER_GOAL }).map((_, i) => (
              <View key={i} style={{ flex: 1, height: 10, borderRadius: 5, backgroundColor: i < water ? C.mintInk : 'rgba(18,121,94,0.18)' }} />
            ))}
          </View>
          <View style={{ flexDirection: 'row', gap: 10 }}>
            <Round onPress={() => setWater(water - 1)}><Minus color={C.mintInk} /></Round>
            <Round onPress={() => setWater(water + 1)}><Plus color={C.mintInk} /></Round>
          </View>
        </Card>

        {/* All routines */}
        <SectionTitle title={t('relief_all')} />
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, paddingRight: 8 }}>
          {FILTERS.map((f) => <Chip key={f.tag} label={t(f.k)} on={filter === f.tag} onPress={() => setFilter(f.tag)} color={C.coral} />)}
        </ScrollView>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
          {all.map((r) => <RoutineCard key={r.id} r={r} width="47.5%" />)}
        </View>

        <SectionTitle title={t('learn')} />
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

        <Small>{t('not_medical')}</Small>
      </ScrollView>
    </Screen>
  )
}

function RoutineCard({ r, width, big }: { r: Routine; width: number | `${number}%`; big?: boolean }) {
  const { t } = useLang()
  const Art = ART[r.art]
  const { bg, ink } = TINT[r.tint]
  const fg = r.tint === 'berry' ? C.white : ink
  return (
    <Pressable onPress={() => router.push(`/relief?id=${r.id}` as Href)} accessibilityRole="button" accessibilityLabel={r.title}
      style={({ pressed }) => ({ width, backgroundColor: bg, borderRadius: 20, padding: 14, gap: 8, transform: [{ scale: pressed ? 0.97 : 1 }] })}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <View style={{ backgroundColor: 'rgba(255,255,255,0.55)', borderRadius: 999, paddingHorizontal: 8, paddingVertical: 3 }}>
          <Text style={{ fontFamily: F.bold, fontSize: T.tiny, color: r.tint === 'berry' ? C.berry : ink }}>{t('relief_min', { n: r.minutes })}</Text>
        </View>
        <Art size={big ? 72 : 56} />
      </View>
      <Text style={{ fontFamily: F.bold, color: fg, fontSize: big ? T.h3 : T.body }} numberOfLines={2}>{r.title}</Text>
      {big ? <Text style={{ fontFamily: F.body, color: fg, fontSize: T.small, opacity: 0.85 }} numberOfLines={3}>{r.why}</Text> : null}
    </Pressable>
  )
}

function Round({ onPress, children }: { onPress: () => void; children: React.ReactNode }) {
  return (
    <Pressable onPress={onPress} style={{ flex: 1, height: 44, borderRadius: 999, backgroundColor: 'rgba(255,255,255,0.7)', alignItems: 'center', justifyContent: 'center' }}>{children}</Pressable>
  )
}
