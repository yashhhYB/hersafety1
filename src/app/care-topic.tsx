// Care topics — design v3 artboards "Cramp relief", "Mood swings", "Water tracker", "Move with your cycle".
// /care-topic?t=cramps|mood|water|move
import { useEffect, useRef, useState } from 'react'
import { Pressable, ScrollView, Text, View } from 'react-native'
import { router, useLocalSearchParams, type Href } from 'expo-router'
import * as Haptics from 'expo-haptics'
import Svg, { Path } from 'react-native-svg'
import { Flame, Leaf, Footprints, Pill, ChevronRight, Wind, Phone, AlertTriangle, Dumbbell } from 'lucide-react-native'
import { Screen, BackButton, Cta, Small, TAB_CLEARANCE } from '@/components/ui'
import { ROUTINES, type Routine } from '@/data/relief'
import { getLogs, saveLog, getEffectiveCycle, type DayLog, type Mood as MoodV } from '@/lib/logs'
import { phaseFor, type Phase } from '@/lib/cycle'
import { call } from '@/lib/sos'
import { useLang, type Key } from '@/lib/i18n'
import { useBreakpoint } from '@/lib/responsive'
import { C, F } from '@/theme'

type Topic = 'cramps' | 'mood' | 'water' | 'move'
const WATER_GOAL = 8
const GLASS_ML = 250

export default function CareTopic() {
  const { t: topicParam } = useLocalSearchParams<{ t?: string }>()
  const topic = (['cramps', 'mood', 'water', 'move'].includes(String(topicParam)) ? topicParam : 'cramps') as Topic
  const { t } = useLang()
  const { pad } = useBreakpoint()
  const date = new Date().toISOString().slice(0, 10)
  const [today, setToday] = useState<DayLog | null>(null)
  const [phase, setPhase] = useState<Phase>('follicular')

  useEffect(() => {
    getLogs().then((l) => setToday(l[date] ?? null))
    getEffectiveCycle().then((s) => { if (s) setPhase(phaseFor(s, date)) })
  }, [])

  async function patch(p: Partial<DayLog>) {
    const log: DayLog = { flow: today?.flow ?? 'none', cramps: today?.cramps ?? 0, mood: today?.mood, symptoms: today?.symptoms ?? [], water: today?.water ?? 0, ...p }
    setToday(log); await saveLog(date, log)
  }

  const bg = topic === 'move' ? '#FFFBEF' : topic === 'water' ? '#F2FBF8' : C.bg
  return (
    <Screen bg={bg}>
      <ScrollView contentContainerStyle={{ padding: pad, gap: 12, paddingBottom: 40 }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
          <BackButton />
          {topic === 'water' && <Text style={{ fontFamily: F.bold, fontSize: 13, color: C.mintInk }}>{t('goal_8')}</Text>}
        </View>
        {topic === 'cramps' && <Cramps t={t} today={today} />}
        {topic === 'mood' && <Mood t={t} today={today} setMood={(m) => patch({ mood: m as MoodV })} />}
        {topic === 'water' && <Water t={t} n={today?.water ?? 0} set={(n) => patch({ water: Math.max(0, Math.min(12, n)) })} />}
        {topic === 'move' && <Move t={t} phase={phase} />}
        <Small>{t('not_medical')}</Small>
      </ScrollView>
    </Screen>
  )
}

type TF = (k: Key, v?: Record<string, string | number>) => string

/* ---------- Cramps ---------- */
function Cramps({ t, today }: { t: TF; today: DayLog | null }) {
  const [secs, setSecs] = useState<number | null>(null)
  const tick = useRef<ReturnType<typeof setInterval> | null>(null)
  useEffect(() => {
    if (secs == null) { if (tick.current) clearInterval(tick.current); return }
    tick.current = setInterval(() => setSecs((s) => (s != null && s > 0 ? s - 1 : (Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {}), null))), 1000)
    return () => { if (tick.current) clearInterval(tick.current) }
  }, [secs != null])
  const mm = secs == null ? t('start_20') : `${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, '0')}`
  const rows: { Icon: typeof Flame; bg: string; ink: string; title: string; sub: string; to?: string }[] = [
    { Icon: Leaf, bg: C.butter, ink: C.butterInk, title: ROUTINES[0].title, sub: `${ROUTINES[0].minutes} ${t('min')} · relaxes the lower back`, to: `/relief?id=${ROUTINES[0].id}` },
    { Icon: Leaf, bg: C.mint, ink: C.mintInk, title: t('ginger_t'), sub: t('ginger_b') },
    { Icon: Footprints, bg: C.lilac, ink: C.lilacInk, title: ROUTINES[2].title, sub: ROUTINES[2].why.split('.')[0], to: `/relief?id=${ROUTINES[2].id}` },
    { Icon: Pill, bg: C.coralSoft, ink: C.coralDark, title: t('tablet_t'), sub: t('tablet_b') },
  ]
  return (
    <>
      <View style={{ backgroundColor: C.coralSoft, borderRadius: 26, padding: 18, gap: 6 }}>
        <Text style={{ fontFamily: F.display, fontSize: 28, color: C.berry }}>{t('cramp_relief')}</Text>
        <Text style={{ fontFamily: F.body, fontSize: 13, lineHeight: 19, color: '#5E3346' }}>{t('cramps_intro')}</Text>
      </View>
      <View style={{ backgroundColor: C.white, borderRadius: 22, padding: 14, flexDirection: 'row', alignItems: 'center', gap: 12, shadowColor: C.berry, shadowOpacity: 0.07, shadowRadius: 18, shadowOffset: { width: 0, height: 6 }, elevation: 2 }}>
        <View style={{ width: 48, height: 48, borderRadius: 16, backgroundColor: C.coral, alignItems: 'center', justifyContent: 'center' }}><Flame color="#fff" size={24} /></View>
        <View style={{ flex: 1, gap: 2 }}>
          <Text style={{ fontFamily: F.bold, fontSize: 15, color: C.berry }}>{t('heat_t')}</Text>
          <Text style={{ fontFamily: F.body, fontSize: 12, color: C.muted }}>{t('heat_b')}</Text>
        </View>
        <Pressable onPress={() => setSecs(secs == null ? 20 * 60 : null)} style={{ backgroundColor: C.berry, borderRadius: 16, paddingHorizontal: 14, paddingVertical: 10, minWidth: 96, alignItems: 'center' }}>
          <Text style={{ fontFamily: F.bold, fontSize: 14, color: '#fff' }}>{secs == null ? mm : `${t('stop')} ${mm}`}</Text>
        </Pressable>
      </View>
      <Text style={{ fontFamily: F.bold, fontSize: 15, color: C.berry }}>{t('more_helps')}</Text>
      <View style={{ gap: 8 }}>
        {rows.map((r) => (
          <Pressable key={r.title} disabled={!r.to} onPress={() => r.to && router.push(r.to as Href)} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: C.white, borderRadius: 18, paddingVertical: 9, paddingHorizontal: 14 }}>
            <View style={{ width: 38, height: 38, borderRadius: 12, backgroundColor: r.bg, alignItems: 'center', justifyContent: 'center' }}><r.Icon color={r.ink} size={20} /></View>
            <View style={{ flex: 1 }}>
              <Text style={{ fontFamily: F.bold, fontSize: 14, color: C.berry }}>{r.title}</Text>
              <Text style={{ fontFamily: F.body, fontSize: 12, color: C.muted }}>{r.sub}</Text>
            </View>
            {r.to ? <ChevronRight color="#7A6E8C" size={20} /> : null}
          </Pressable>
        ))}
      </View>
      <View style={{ backgroundColor: C.berry, borderRadius: 22, padding: 16, gap: 6 }}>
        <Text style={{ fontFamily: F.bold, fontSize: 14, color: '#FFD66B' }}>{t('see_doc_if')}</Text>
        <Text style={{ fontFamily: F.body, fontSize: 12, lineHeight: 19, color: '#EAE3F5' }}>{t('see_doc_b')}</Text>
      </View>
      <Cta label={t('log_pain')} onPress={() => router.push('/log')} />
      {today?.cramps ? <Small style={{ textAlign: 'center' }}>{t('cramps')}: {['', 'mild', 'medium', 'strong'][today.cramps]}</Small> : null}
    </>
  )
}

/* ---------- Mood ---------- */
function Mood({ t, today, setMood }: { t: TF; today: DayLog | null; setMood: (m: string) => void }) {
  const [breath, setBreath] = useState<'idle' | 'in' | 'hold' | 'out'>('idle')
  const [left, setLeft] = useState(120)
  useEffect(() => {
    if (breath === 'idle') return
    const seq: ['in' | 'hold' | 'out', number][] = [['in', 4], ['hold', 4], ['out', 6]]
    let i = 0, step = 0
    setBreath('in')
    const id = setInterval(() => {
      step++
      if (step >= seq[i][1]) { step = 0; i = (i + 1) % 3; setBreath(seq[i][0]) }
      setLeft((l) => { if (l <= 1) { clearInterval(id); setBreath('idle'); return 120 } return l - 1 })
    }, 1000)
    return () => clearInterval(id)
  }, [breath !== 'idle'])
  const moods: { v: string; k: Key; e: string }[] = [
    { v: 'happy', k: 'm_happy', e: '😊' }, { v: 'calm', k: 'm_calm', e: '😌' }, { v: 'sad', k: 'm_sad', e: '😢' }, { v: 'irritable', k: 'm_irritable', e: '😤' }, { v: 'anxious', k: 'm_anxious', e: '😟' },
  ]
  const breathText = breath === 'idle' ? t('calm_sub') : breath === 'in' ? 'Breathe in… 4' : breath === 'hold' ? 'Hold… 4' : 'Breathe out… 6'
  const tips = ['Step outside for 10 min of daylight', 'Less tea, coffee & sugar this week', 'Text a friend how you feel', 'Sleep 7–8 hours, same time daily']
  return (
    <>
      <Text style={{ fontFamily: F.display, fontSize: 28, color: C.berry }}>{t('mood_swings')}</Text>
      <View style={{ gap: 8 }}>
        <Text style={{ fontFamily: F.bold, fontSize: 14, color: C.berry }}>{t('how_now')}</Text>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          {moods.map((m) => {
            const on = today?.mood === m.v
            return (
              <Pressable key={m.v} onPress={() => setMood(m.v)} style={{ borderWidth: 1.5, borderColor: on ? C.lilacInk : '#EEDFE4', backgroundColor: on ? C.lilacInk : C.white, borderRadius: 18, paddingHorizontal: 14, paddingVertical: 9 }}>
                <Text style={{ fontFamily: F.bold, fontSize: 13, color: on ? C.white : C.berry }}>{m.e} {t(m.k)}</Text>
              </Pressable>
            )
          })}
        </View>
      </View>
      <View style={{ backgroundColor: C.lilac, borderRadius: 22, padding: 16, gap: 6 }}>
        <Text style={{ fontFamily: F.bold, fontSize: 14, color: '#4B36B8' }}>{t('why_happens')}</Text>
        <Text style={{ fontFamily: F.body, fontSize: 13, lineHeight: 20, color: C.berry }}>{t('mood_why')}</Text>
      </View>
      <View style={{ backgroundColor: C.berry, borderRadius: 26, padding: 18, flexDirection: 'row', alignItems: 'center', gap: 16 }}>
        <View style={{ width: 92, height: 92, borderRadius: 46, backgroundColor: '#4B36B8', alignItems: 'center', justifyContent: 'center', borderWidth: 10, borderColor: 'rgba(184,164,255,0.25)', transform: [{ scale: breath === 'in' ? 1.08 : breath === 'out' ? 0.92 : 1 }] }}>
          <Wind color="#fff" size={30} />
        </View>
        <View style={{ flex: 1, gap: 6 }}>
          <Text style={{ fontFamily: F.bold, fontSize: 16, color: '#fff' }}>{t('calm_breath')}</Text>
          <Text style={{ fontFamily: F.body, fontSize: 12, color: '#DCD3EE' }}>{breathText}{breath !== 'idle' ? ` · ${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}` : ''}</Text>
          <Pressable onPress={() => setBreath(breath === 'idle' ? 'in' : 'idle')} style={{ alignSelf: 'flex-start', backgroundColor: '#B8A4FF', borderRadius: 14, paddingHorizontal: 14, paddingVertical: 8 }}>
            <Text style={{ fontFamily: F.bold, fontSize: 13, color: C.berry }}>{breath === 'idle' ? t('relief_start') : t('stop')}</Text>
          </Pressable>
        </View>
      </View>
      <View style={{ gap: 8 }}>
        <Text style={{ fontFamily: F.bold, fontSize: 14, color: C.berry }}>{t('small_things')}</Text>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          {tips.map((x) => <View key={x} style={{ width: '48%', backgroundColor: C.white, borderRadius: 16, padding: 12 }}><Text style={{ fontFamily: F.semi, fontSize: 12, lineHeight: 16, color: C.berry }}>{x}</Text></View>)}
        </View>
      </View>
      <View style={{ backgroundColor: C.coralSoft, borderRadius: 20, padding: 14, gap: 6 }}>
        <Text style={{ fontFamily: F.bold, fontSize: 13, color: '#9E1F42' }}>{t('talk_if')}</Text>
        <Text style={{ fontFamily: F.body, fontSize: 12, lineHeight: 18, color: C.berry }}>{t('talk_b')}</Text>
        <Pressable onPress={() => call('14416')} style={{ alignSelf: 'flex-start', backgroundColor: '#9E1F42', borderRadius: 14, paddingHorizontal: 12, paddingVertical: 8, flexDirection: 'row', gap: 6, alignItems: 'center' }}>
          <Phone color="#fff" size={14} /><Text style={{ fontFamily: F.bold, fontSize: 12, color: '#fff' }}>Call 14416</Text>
        </Pressable>
      </View>
    </>
  )
}

/* ---------- Water ---------- */
function Water({ t, n, set }: { t: TF; n: number; set: (n: number) => void }) {
  const fill = Math.min(1, n / WATER_GOAL)
  return (
    <>
      <Text style={{ fontFamily: F.display, fontSize: 28, color: C.berry }}>{t('water_today')}</Text>
      <View style={{ backgroundColor: C.white, borderRadius: 28, padding: 20, flexDirection: 'row', alignItems: 'center', gap: 22, shadowColor: C.mintInk, shadowOpacity: 0.08, shadowRadius: 18, shadowOffset: { width: 0, height: 6 }, elevation: 2 }}>
        <View style={{ width: 96, height: 190, borderRadius: 30, backgroundColor: C.mint, borderWidth: 3, borderColor: '#BDEBDD', overflow: 'hidden', justifyContent: 'flex-end' }}>
          <View style={{ height: `${fill * 100}%`, backgroundColor: '#3CC4A0' }} />
        </View>
        <View style={{ flex: 1, gap: 8 }}>
          <Text style={{ fontFamily: F.display, fontSize: 52, lineHeight: 56, color: C.mintInk }}>{n}<Text style={{ fontSize: 22, color: C.muted }}>/{WATER_GOAL}</Text></Text>
          <Text style={{ fontFamily: F.semi, fontSize: 13, color: C.muted }}>{t('ml_so_far', { n: n * GLASS_ML })}</Text>
          <View style={{ flexDirection: 'row', gap: 8, marginTop: 6 }}>
            <Pressable onPress={() => set(n - 1)} accessibilityLabel="Remove a glass" style={{ width: 48, height: 48, borderRadius: 24, borderWidth: 1.5, borderColor: '#BDEBDD', backgroundColor: C.white, alignItems: 'center', justifyContent: 'center' }}>
              <Text style={{ fontFamily: F.bold, fontSize: 22, color: C.mintInk }}>−</Text>
            </Pressable>
            <Pressable onPress={() => { set(n + 1); Haptics.selectionAsync().catch(() => {}) }} style={{ height: 48, borderRadius: 24, backgroundColor: C.mintInk, paddingHorizontal: 18, alignItems: 'center', justifyContent: 'center' }}>
              <Text style={{ fontFamily: F.bold, fontSize: 14, color: '#fff' }}>{t('plus_glass')}</Text>
            </Pressable>
          </View>
        </View>
      </View>
      <View style={{ flexDirection: 'row', gap: 6 }}>
        {Array.from({ length: WATER_GOAL }).map((_, i) => (
          <Svg key={i} viewBox="0 0 24 30" style={{ flex: 1, height: 40 }}>
            <Path d="M3 2h18l-2.5 25a2 2 0 0 1-2 1.8h-9a2 2 0 0 1-2-1.8z" fill={i < n ? '#3CC4A0' : '#fff'} stroke={C.mintInk} strokeWidth="1.6" strokeLinejoin="round" />
          </Svg>
        ))}
      </View>
      <View style={{ backgroundColor: C.mint, borderRadius: 22, padding: 16, gap: 6 }}>
        <Text style={{ fontFamily: F.bold, fontSize: 14, color: '#0E6A52' }}>{t('why_week')}</Text>
        <Text style={{ fontFamily: F.body, fontSize: 13, lineHeight: 20, color: C.berry }}>{t('water_why')}</Text>
      </View>
      <Pressable onPress={() => router.push('/settings')} style={{ backgroundColor: C.white, borderRadius: 22, padding: 14, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <Text style={{ fontFamily: F.bold, fontSize: 14, color: C.berry }}>{t('reminders')}</Text>
        <ChevronRight color="#7A6E8C" size={20} />
      </Pressable>
    </>
  )
}

/* ---------- Move ---------- */
function Move({ t, phase }: { t: TF; phase: Phase }) {
  const [sel, setSel] = useState<Phase>(phase)
  useEffect(() => setSel(phase), [phase])
  const r: Routine | undefined = ROUTINES.find((x) => x.phase?.includes(sel))
  const tag: Record<Phase, string> = { period: 'GENTLE · PERIOD DAYS', follicular: 'ENERGY RISING · FOLLICULAR', ovulation: 'PEAK · OVULATION', luteal: 'SLOW & STEADY · LUTEAL' }
  const phases: Phase[] = ['period', 'follicular', 'ovulation', 'luteal']
  return (
    <>
      <View style={{ gap: 4 }}>
        <Text style={{ fontFamily: F.display, fontSize: 28, color: C.berry }}>{t('move_title')}</Text>
        <Text style={{ fontFamily: F.semi, fontSize: 13, color: C.muted }}>{t('move_sub2')}</Text>
      </View>
      <View style={{ flexDirection: 'row', gap: 6, backgroundColor: C.white, borderRadius: 18, padding: 5 }}>
        {phases.map((p) => (
          <Pressable key={p} onPress={() => setSel(p)} style={{ flex: 1, borderRadius: 14, paddingVertical: 9, backgroundColor: sel === p ? C.berry : 'transparent', alignItems: 'center' }}>
            <Text numberOfLines={1} style={{ fontFamily: F.bold, fontSize: 11, color: sel === p ? '#fff' : C.muted }}>{t(`phase_${p}` as Key)}</Text>
          </Pressable>
        ))}
      </View>
      {r && (
        <View style={{ backgroundColor: C.berry, borderRadius: 26, padding: 18, gap: 8 }}>
          <Text style={{ fontFamily: F.bold, fontSize: 11, letterSpacing: 1, color: '#FFD66B' }}>{tag[sel]}</Text>
          <Text style={{ fontFamily: F.display, fontSize: 22, lineHeight: 26, color: '#fff' }}>{r.title}</Text>
          <Text style={{ fontFamily: F.body, fontSize: 13, lineHeight: 19, color: '#DCD3EE' }}>{r.why}</Text>
          <Pressable onPress={() => router.push(`/relief?id=${r.id}` as Href)} style={{ alignSelf: 'flex-start', marginTop: 4, backgroundColor: '#FFD66B', borderRadius: 16, paddingHorizontal: 16, paddingVertical: 10 }}>
            <Text style={{ fontFamily: F.bold, fontSize: 14, color: C.berry }}>{t('relief_start')} {r.minutes} {t('min')}</Text>
          </Pressable>
        </View>
      )}
      <View style={{ gap: 8 }}>
        {(r?.steps ?? []).map((s, i) => (
          <View key={i} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: C.white, borderRadius: 18, paddingVertical: 11, paddingHorizontal: 14 }}>
            <View style={{ width: 40, height: 40, borderRadius: 13, backgroundColor: C.butter, alignItems: 'center', justifyContent: 'center' }}><Dumbbell color={C.butterInk} size={20} /></View>
            <Text style={{ flex: 1, fontFamily: F.semi, fontSize: 13, lineHeight: 18, color: C.berry }}>{s.text}</Text>
            {s.seconds ? <Text style={{ fontFamily: F.bold, fontSize: 12, color: C.butterInk }}>{Math.round(s.seconds / 60) || 1} {t('min')}</Text> : null}
          </View>
        ))}
      </View>
      <View style={{ flexDirection: 'row', gap: 10, alignItems: 'flex-start', backgroundColor: C.coralSoft, borderRadius: 18, padding: 12 }}>
        <AlertTriangle color={C.coralDark} size={18} />
        <Text style={{ flex: 1, fontFamily: F.body, fontSize: 12, lineHeight: 18, color: C.berry }}>{t('move_caution')}</Text>
      </View>
    </>
  )
}
