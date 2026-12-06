// Home v3 — greeting · cycle (or Expecting) · Today's care · Stay safe · Your circle · setup nudge.
import { useCallback, useState } from 'react'
import { ScrollView, Text, View, Pressable } from 'react-native'
import { router, useFocusEffect, type Href } from 'expo-router'
import Svg, { Circle } from 'react-native-svg'
import AsyncStorage from '@react-native-async-storage/async-storage'
import { MapPin, Phone, Footprints, Settings as Gear, Sparkles, PhoneIncoming, Radio, Flame, Smile, GlassWater, Dumbbell, Power, Users, ChevronRight, Siren, MessageCircleHeart } from 'lucide-react-native'
import { useLang, type Key } from '@/lib/i18n'
import { Screen, H1, Body, Card, IconTile, SectionTitle, Avatar, Small, Label, Button } from '@/components/ui'
import { HeroShield, ExpectingMom } from '@/components/illustrations'
import { cycleDay, phaseFor, daysUntilNextPeriod, clampLength, type CycleSettings } from '@/lib/cycle'
import { getProfile, getContacts, getTriggerPrefs, type Profile, type Contact } from '@/lib/storage'
import { getEffectiveCycle, getLogs, saveLog, type DayLog } from '@/lib/logs'
import { weeksFromDueDate, weeksSinceBirth, trimester } from '@/lib/pregnancy'
import { call } from '@/lib/sos'
import { C, F, S, T, TINT } from '@/theme'
import { useBreakpoint } from '@/lib/responsive'

const tipFor = {
  period: 'Warm compress + gentle stretches ease cramps. Drink water and rest.',
  follicular: 'Energy is rising — great days for cardio or a dance class.',
  ovulation: 'You may feel most confident now. Strength workouts feel easier.',
  luteal: 'Cravings and mood dips are normal. Try iron-rich foods and early sleep.',
} as const
const NUDGE = 'hs.nudge.power'
const WATER_GOAL = 8

export default function Home() {
  const { t } = useLang()
  const { pad, scale, small } = useBreakpoint()
  const [s, setS] = useState<CycleSettings | null>(null)
  const [profile, setProfile] = useState<Profile | null>(null)
  const [contacts, setContacts] = useState<Contact[]>([])
  const [today, setToday] = useState<DayLog | null>(null)
  const [nudge, setNudge] = useState(false)
  const date = new Date().toISOString().slice(0, 10)

  useFocusEffect(useCallback(() => {
    getEffectiveCycle().then(setS)
    getProfile().then(setProfile)
    getContacts().then(setContacts)
    getLogs().then((l) => setToday(l[date] ?? null))
    Promise.all([getTriggerPrefs(), AsyncStorage.getItem(NUDGE)]).then(([p, dismissed]) => setNudge(!p.power && !dismissed))
  }, []))
  if (!s) return <Screen><View /></Screen>

  const stage = profile?.lifeStage ?? 'young'
  const day = cycleDay(s, date)
  const len = clampLength(s.cycleLength)
  const phase = phaseFor(s, date)
  const next = daysUntilNextPeriod(s, date)
  const noCycle = stage === 'pregnant' || stage === 'menopause' || stage === 'postpartum'
  const hour = new Date().getHours()
  const lateNight = hour >= 20 || hour < 5
  const greetKey: Key = hour < 5 ? 'good_night' : hour < 12 ? 'good_morning' : hour < 17 ? 'good_afternoon' : hour < 20 ? 'good_evening' : 'good_night'
  const name = profile?.name?.trim() ? `, ${profile.name.trim()}` : ''
  const water = today?.water ?? 0
  const modeKeys: Partial<Record<typeof stage, [Key, Key]>> = { teen: ['mode_teen_t', 'mode_teen_b'], ttc: ['mode_ttc_t', 'mode_ttc_b'], menopause: ['mode_meno_t', 'mode_meno_b'] }
  const m = modeKeys[stage]

  async function addWater() {
    const n = Math.min(WATER_GOAL + 4, water + 1)
    const log: DayLog = { flow: today?.flow ?? 'none', cramps: today?.cramps ?? 0, mood: today?.mood, symptoms: today?.symptoms ?? [], water: n }
    setToday(log); await saveLog(date, log)
  }

  return (
    <Screen>
      <ScrollView contentContainerStyle={{ padding: pad, gap: S.lg, paddingBottom: 40 }}>
        {/* Header */}
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <View style={{ flex: 1, gap: 8 }}>
            <H1>{t(greetKey, { name })}</H1>
            <Pressable onPress={() => router.push('/log')} style={{ alignSelf: 'flex-start', backgroundColor: C.coralSoft, borderRadius: 999, paddingHorizontal: 14, paddingVertical: 8 }}>
              <Text style={{ fontFamily: F.bold, color: C.coralDark }}>✎ {t('log_today')}</Text>
            </Pressable>
          </View>
          <View>
            {stage === 'pregnant' || stage === 'postpartum' ? <ExpectingMom size={scale(104)} /> : <HeroShield size={scale(104)} />}
            <Pressable onPress={() => router.push('/settings')} accessibilityLabel={t('settings')} style={{ position: 'absolute', right: -4, top: -4, backgroundColor: C.white, borderRadius: 20, padding: 8 }}>
              <Gear color={C.berry} size={20} />
            </Pressable>
          </View>
        </View>

        {/* Expecting / after birth */}
        {(stage === 'pregnant' || stage === 'postpartum') && <ExpectingCard profile={profile!} />}

        {m && (
          <Card bg={C.butter} style={{ gap: 6 }}>
            <View style={{ flexDirection: 'row', gap: 8, alignItems: 'center' }}>
              <Sparkles color={C.butterInk} size={20} />
              <Label color={C.butterInk}>{t(m[0])}</Label>
            </View>
            <Body style={{ color: C.butterInk }}>{t(m[1])}</Body>
          </Card>
        )}

        {/* Night */}
        {lateNight && (
          <Card bg={C.berry} style={{ gap: 10 }}>
            <Label color="#fff">🌙 {t('night_t')}</Label>
            <Body style={{ color: '#fff', opacity: 0.85 }}>{t('night_b')}</Body>
            <View style={{ flexDirection: 'row', gap: 10 }}>
              <Button small label={t('safewalk')} style={{ flex: 1 }} onPress={() => router.push('/safewalk')} />
              <Button small label={t('fake_call')} variant="dark" style={{ flex: 1, backgroundColor: 'rgba(255,255,255,0.15)' }} onPress={() => router.push('/fake-call')} />
            </View>
          </Card>
        )}

        {/* Cycle ring */}
        {!noCycle && (
          <Card bg={C.coral} style={{ flexDirection: 'row', alignItems: 'center', gap: 16, paddingVertical: 20 }} onPress={() => router.navigate('/care')}>
            <Ring day={day} len={len} size={small ? 92 : 112} />
            <View style={{ flex: 1, gap: 4 }}>
              <Small color="rgba(255,255,255,0.85)">{t('cycle_day').toUpperCase()}</Small>
              <Text style={{ fontFamily: F.display, fontSize: small ? 32 : 40, color: '#fff', lineHeight: 44 }}>{day}<Text style={{ fontSize: 18 }}> / {len}</Text></Text>
              <Text style={{ fontFamily: F.bold, color: '#fff' }}>{t(`phase_${phase}` as Key)}</Text>
              <Small color="rgba(255,255,255,0.9)">{next === 0 ? t('period_today') : t('period_in', { n: next })}</Small>
            </View>
            <ChevronRight color="#fff" size={20} />
          </Card>
        )}

        {/* Today's care */}
        {!noCycle && (
          <>
            <SectionTitle title={t('todays_care')} action={t('tab_care')} onAction={() => router.navigate('/care')} />
            <View style={{ flexDirection: 'row', gap: 10 }}>
              <CareChip Icon={Flame} tint="coral" label={t('cramps')} sub={today?.cramps ? ['', 'Mild', 'Medium', 'Strong'][today.cramps] : '—'} onPress={() => router.push('/log')} />
              <CareChip Icon={Smile} tint="butter" label={t('mood')} sub={today?.mood ? today.mood : '—'} onPress={() => router.push('/log')} />
              <CareChip Icon={GlassWater} tint="sky" label={t('water')} sub={`${water}/${WATER_GOAL}`} onPress={addWater} />
              <CareChip Icon={Dumbbell} tint="mint" label={t('move')} sub="15 min" onPress={() => router.navigate('/care')} />
            </View>
            <Card bg={C.butter} flat>
              <Label color={C.butterInk}>{t('todays_tip')}</Label>
              <Body style={{ color: C.butterInk }}>{tipFor[phase]}</Body>
            </Card>
          </>
        )}

        {/* Setup nudge: power button */}
        {nudge && (
          <Card bg={C.lilac} style={{ gap: 10 }}>
            <View style={{ flexDirection: 'row', gap: 10, alignItems: 'center' }}>
              <View style={{ width: 40, height: 40, borderRadius: 14, backgroundColor: C.white, alignItems: 'center', justifyContent: 'center' }}><Power color={C.lilacInk} size={20} /></View>
              <Label color={C.lilacInk} style={{ flex: 1 }}>{t('setup_power_t')}</Label>
            </View>
            <Body style={{ color: C.lilacInk }}>{t('setup_power_b')}</Body>
            <View style={{ flexDirection: 'row', gap: 10 }}>
              <Button small label={t('set_up')} style={{ flex: 1, backgroundColor: C.lilacInk }} onPress={() => router.push('/sos-triggers' as Href)} />
              <Button small label={t('later')} variant="white" style={{ flex: 1 }} onPress={async () => { setNudge(false); await AsyncStorage.setItem(NUDGE, '1') }} />
            </View>
          </Card>
        )}

        {/* Stay safe */}
        <SectionTitle title={t('stay_safe')} action={t('tab_safety')} onAction={() => router.navigate('/safety')} />
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>
          <IconTile tint="mint" label={t('safewalk')} hint={t('rt_safest_night')} Icon={Footprints} onPress={() => router.push('/safewalk')} />
          <IconTile tint="lilac" label={t('fake_call')} Icon={PhoneIncoming} onPress={() => router.push('/fake-call')} />
          <IconTile tint="sky" label={t('share_live')} Icon={Radio} onPress={() => router.push('/safewalk')} />
          <IconTile tint="peach" label={t('nearby_help')} Icon={MapPin} onPress={() => router.navigate('/safety')} />
        </View>

        {/* Your circle */}
        <SectionTitle title={t('your_circle')} action={t('add')} onAction={() => router.navigate('/guardians')} />
        <Card onPress={() => router.navigate('/guardians')} style={{ gap: 12 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
            <View style={{ flexDirection: 'row' }}>
              {contacts.length ? contacts.slice(0, 4).map((c, i) => (
                <View key={i} style={{ marginLeft: i ? -10 : 0 }}><Avatar name={c.name} tint={(['coral', 'lilac', 'mint', 'butter'] as const)[i % 4]} /></View>
              )) : <View style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: C.coralSoft, alignItems: 'center', justifyContent: 'center' }}><Users color={C.coralDark} size={20} /></View>}
            </View>
            <View style={{ flex: 1 }}>
              <Label>{contacts.length ? t('circle_n', { n: contacts.length }) : t('your_circle')}</Label>
              <Small>{contacts.length ? contacts.map((c) => c.name.split(' ')[0]).join(', ') : t('circle_none')}</Small>
            </View>
            <ChevronRight color={C.muted} size={18} />
          </View>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: C.lilac, borderRadius: 16, padding: 12 }}>
            <Users color={C.lilacInk} size={18} />
            <View style={{ flex: 1 }}>
              <Text style={{ fontFamily: F.bold, color: C.lilacInk, fontSize: T.small + 1 }}>{t('guardians')}</Text>
              <Text style={{ fontFamily: F.body, color: C.lilacInk, fontSize: T.small }}>{t('guardians_sub')}</Text>
            </View>
          </View>
        </Card>

        <View style={{ flexDirection: 'row', gap: 12 }}>
          <IconTile tint="berry" label={t('tab_sos')} hint={t('hold_3')} Icon={Siren} onPress={() => router.navigate('/sos')} />
          <IconTile tint="coral" label={t('ask')} Icon={MessageCircleHeart} onPress={() => router.push('/ask')} />
        </View>
        <Button variant="white" icon={Phone} label={t('call_181')} onPress={() => call('181')} />
      </ScrollView>
    </Screen>
  )
}

function Ring({ day, len, size = 112 }: { day: number; len: number; size?: number }) {
  const r = size / 2 - 10, w = 10
  const circ = 2 * Math.PI * r
  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      <Svg width={size} height={size} style={{ position: 'absolute', transform: [{ rotate: '-90deg' }] }}>
        <Circle cx={size / 2} cy={size / 2} r={r} stroke="rgba(255,255,255,0.25)" strokeWidth={w} fill="none" />
        <Circle cx={size / 2} cy={size / 2} r={r} stroke="#fff" strokeWidth={w} fill="none" strokeLinecap="round" strokeDasharray={`${(Math.min(day, len) / len) * circ} ${circ}`} />
      </Svg>
      <Text style={{ fontFamily: F.display, fontSize: size * 0.27, color: '#fff' }}>{Math.round((Math.min(day, len) / len) * 100)}%</Text>
    </View>
  )
}

function CareChip({ Icon, tint, label, sub, onPress }: { Icon: typeof Flame; tint: keyof typeof TINT; label: string; sub: string; onPress: () => void }) {
  const { bg, ink } = TINT[tint]
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={`${label} ${sub}`}
      style={({ pressed }) => ({ flex: 1, backgroundColor: bg, borderRadius: 18, paddingVertical: 12, paddingHorizontal: 8, alignItems: 'center', gap: 4, transform: [{ scale: pressed ? 0.96 : 1 }] })}>
      <Icon color={ink} size={22} />
      <Text style={{ fontFamily: F.bold, color: ink, fontSize: 12 }}>{label}</Text>
      <Text style={{ fontFamily: F.body, color: ink, fontSize: 11, textTransform: 'capitalize' }} numberOfLines={1}>{sub}</Text>
    </Pressable>
  )
}

function ExpectingCard({ profile }: { profile: Profile }) {
  const { t } = useLang()
  const after = profile.lifeStage === 'postpartum'
  const weeks = after ? (profile.birthDate ? weeksSinceBirth(profile.birthDate) : 0) : (profile.dueDate ? weeksFromDueDate(profile.dueDate) : 0)
  const hasDate = after ? !!profile.birthDate : !!profile.dueDate
  return (
    <Card bg={C.lilac} style={{ gap: 10 }} onPress={() => router.push('/expecting' as Href)}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
        <Sparkles color={C.lilacInk} size={20} />
        <Label color={C.lilacInk} style={{ flex: 1 }}>{after ? t('exp_after', { n: weeks }) : hasDate ? t('exp_title', { n: weeks }) : t('mode_preg_t')}</Label>
        <ChevronRight color={C.lilacInk} size={18} />
      </View>
      <Body style={{ color: C.lilacInk }}>{hasDate ? (after ? t('mode_post_b') : `${t('exp_tri', { n: trimester(weeks) })} · ${t('exp_tips')}`) : t('exp_set_due')}</Body>
      {!after && (
        <View style={{ flexDirection: 'row', gap: 10 }}>
          <Button small label={t('exp_hospital')} style={{ flex: 1, backgroundColor: C.lilacInk }} onPress={() => router.push((profile.hospital ? '/safewalk?preset=hospital' : '/expecting') as Href)} />
          <Button small label={t('exp_danger')} variant="white" style={{ flex: 1 }} onPress={() => router.push('/expecting' as Href)} />
        </View>
      )}
    </Card>
  )
}
