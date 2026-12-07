// Home — design v3 "Main" artboard, 1:1.
// Header (small greeting + big name + round bell) · coral cycle card with ring + "+ Log today" · Today's care (4 icon squares)
// · Stay safe (4 white icon squares) · dark Guardians card with stacked avatars. Expecting / night / power-nudge cards slot in.
import { useCallback, useState } from 'react'
import { ScrollView, Text, View, Pressable } from 'react-native'
import { router, useFocusEffect, type Href } from 'expo-router'
import Svg, { Circle } from 'react-native-svg'
import AsyncStorage from '@react-native-async-storage/async-storage'
import { Bell, Flame, Smile, Droplet, Activity, Footprints, PhoneIncoming, Radio, MapPin, ChevronRight, Power, Sparkles } from 'lucide-react-native'
import { useLang, type Key } from '@/lib/i18n'
import { Screen, Body, Card, IconSquare, Small, Label, Button, TAB_CLEARANCE } from '@/components/ui'
import { cycleDay, phaseFor, daysUntilNextPeriod, clampLength, type CycleSettings } from '@/lib/cycle'
import { getProfile, getContacts, getTriggerPrefs, type Profile, type Contact } from '@/lib/storage'
import { getEffectiveCycle, getLogs, saveLog, type DayLog } from '@/lib/logs'
import { weeksFromDueDate, weeksSinceBirth, trimester } from '@/lib/pregnancy'
import { useBreakpoint } from '@/lib/responsive'
import { C, F, SHADOW } from '@/theme'

const NUDGE = 'hs.nudge.power'
const WATER_GOAL = 8
const AV = ['#FFD66B', '#7BE0C3', '#B8A4FF', '#FFC2CE']

export default function Home() {
  const { t } = useLang()
  const { pad, small } = useBreakpoint()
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
    Promise.all([getTriggerPrefs(), AsyncStorage.getItem(NUDGE)]).then(([p, d]) => setNudge(!p.power && !d))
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
  const greet: Key = hour < 5 ? 'greet_small_night' : hour < 12 ? 'greet_small' : hour < 17 ? 'greet_small_aft' : hour < 20 ? 'greet_small_eve' : 'greet_small_night'
  const name = profile?.name?.trim() || 'HerSafety'
  const water = today?.water ?? 0

  async function addWater() {
    const log: DayLog = { flow: today?.flow ?? 'none', cramps: today?.cramps ?? 0, mood: today?.mood, symptoms: today?.symptoms ?? [], water: Math.min(12, water + 1) }
    setToday(log); await saveLog(date, log)
  }

  return (
    <Screen>
      <ScrollView contentContainerStyle={{ paddingHorizontal: pad, paddingTop: 8, gap: 18, paddingBottom: TAB_CLEARANCE }}>
        {/* Header */}
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
          <View style={{ gap: 2, flex: 1 }}>
            <Text style={{ fontFamily: F.semi, fontSize: 14, color: '#7A6E8C' }}>{t(greet)}</Text>
            <Text numberOfLines={1} style={{ fontFamily: F.display, fontSize: 30, color: C.berry, letterSpacing: -0.3 }}>{name}</Text>
          </View>
          <Pressable onPress={() => router.push('/settings')} accessibilityLabel={t('settings')}
            style={{ width: 46, height: 46, borderRadius: 23, backgroundColor: C.white, alignItems: 'center', justifyContent: 'center', ...SHADOW }}>
            <Bell color={C.berry} size={22} />
          </Pressable>
        </View>

        {(stage === 'pregnant' || stage === 'postpartum') && <ExpectingCard profile={profile!} />}

        {/* Cycle card */}
        {!noCycle && (
          <Pressable onPress={() => router.navigate('/care')} style={{ backgroundColor: C.coral, borderRadius: 28, padding: 20, flexDirection: 'row', gap: 18, alignItems: 'center' }}>
            <Ring day={day} len={len} size={small ? 100 : 112} />
            <View style={{ gap: 8, flex: 1 }}>
              <Text style={{ fontFamily: F.bold, fontSize: 11, color: C.white, letterSpacing: 1 }}>{t(`phase_${phase}` as Key).toUpperCase()}</Text>
              <Text style={{ fontFamily: F.display, fontSize: 22, lineHeight: 25, color: C.white }}>{next === 0 ? t('period_today') : t('period_range', { n: next })}</Text>
              <Pressable onPress={() => router.push('/log')} hitSlop={6} accessibilityRole="button" style={{ alignSelf: 'flex-start', backgroundColor: C.white, borderRadius: 16, paddingHorizontal: 14, paddingVertical: 8 }}>
                <Text style={{ fontFamily: F.bold, fontSize: 13, color: C.coralDark }}>{t('log_plus')}</Text>
              </Pressable>
            </View>
          </Pressable>
        )}

        {/* Night helper */}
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

        {/* Today's care */}
        {!noCycle && (
          <View style={{ gap: 12 }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' }}>
              <Text style={{ fontFamily: F.bold, fontSize: 17, color: C.berry }}>{t('todays_care')}</Text>
              <Pressable onPress={() => router.navigate('/care')} hitSlop={14} accessibilityRole="link"><Text style={{ fontFamily: F.bold, fontSize: 12, color: C.coralDark }}>{t('see_all')}</Text></Pressable>
            </View>
            <View style={{ flexDirection: 'row', gap: 10 }}>
              <IconSquare Icon={Flame} bg={C.coralSoft} fg={C.coralDark} label={t('cramps')} onPress={() => router.push('/care-topic?t=cramps' as Href)} />
              <IconSquare Icon={Smile} bg={C.lilac} fg={C.lilacInk} label={t('mood')} onPress={() => router.push('/care-topic?t=mood' as Href)} />
              <IconSquare Icon={Droplet} bg={C.mint} fg={C.mintInk} label={`${t('water')} ${water}/${WATER_GOAL}`} onPress={addWater} />
              <IconSquare Icon={Activity} bg={C.butter} fg={C.butterInk} label={t('move')} onPress={() => router.push('/care-topic?t=move' as Href)} />
            </View>
          </View>
        )}

        {/* Stay safe */}
        <View style={{ gap: 12 }}>
          <Text style={{ fontFamily: F.bold, fontSize: 17, color: C.berry }}>{t('stay_safe')}</Text>
          <View style={{ flexDirection: 'row', gap: 10 }}>
            <IconSquare white Icon={Footprints} label={t('safewalk')} onPress={() => router.push('/safewalk')} />
            <IconSquare white Icon={PhoneIncoming} label={t('fake_call')} onPress={() => router.push('/fake-call')} />
            <IconSquare white Icon={Radio} label={t('share_live')} onPress={() => router.push('/safewalk')} />
            <IconSquare white Icon={MapPin} label={t('nearby_help').split(' ')[0]} onPress={() => router.push('/nearby' as Href)} />
          </View>
        </View>

        {/* Power-button nudge (once) */}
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

        {/* Guardians card */}
        <Pressable onPress={() => router.navigate('/guardians')} style={{ backgroundColor: C.berry, borderRadius: 24, padding: 16, flexDirection: 'row', alignItems: 'center', gap: 14 }}>
          <View style={{ flexDirection: 'row' }}>
            {(contacts.length ? contacts.slice(0, 2).map((c) => c.name.split(' ').map((w) => w[0]).join('').slice(0, 2).toUpperCase()) : ['AK', 'SP']).concat(['+9']).map((ini, i) => (
              <View key={i} style={{ width: 36, height: 36, borderRadius: 18, backgroundColor: AV[i], borderWidth: 2, borderColor: C.berry, alignItems: 'center', justifyContent: 'center', marginLeft: i ? -10 : 0 }}>
                <Text style={{ fontFamily: F.bold, fontSize: 13, color: C.berry }}>{ini}</Text>
              </View>
            ))}
          </View>
          <View style={{ flex: 1, gap: 2 }}>
            <Text style={{ fontFamily: F.bold, fontSize: 15, color: C.white }}>12 {t('g_within')}</Text>
            <Text style={{ fontFamily: F.body, fontSize: 12, color: '#D4CBE4' }}>{t('guardians_sub')}</Text>
          </View>
          <ChevronRight color={C.white} size={22} />
        </Pressable>

        <Small style={{ textAlign: 'center' }}>{contacts.length ? t('circle_n', { n: contacts.length }) : t('circle_none')}</Small>
      </ScrollView>
    </Screen>
  )
}

function Ring({ day, len, size }: { day: number; len: number; size: number }) {
  const r = size / 2 - 8, w = 10
  const circ = 2 * Math.PI * r
  const { t } = useLang()
  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      <Svg width={size} height={size} style={{ position: 'absolute', transform: [{ rotate: '-90deg' }] }}>
        <Circle cx={size / 2} cy={size / 2} r={r} stroke="rgba(255,255,255,0.3)" strokeWidth={w} fill="none" />
        <Circle cx={size / 2} cy={size / 2} r={r} stroke="#fff" strokeWidth={w} fill="none" strokeLinecap="round" strokeDasharray={`${(Math.min(day, len) / len) * circ} ${circ}`} />
      </Svg>
      <Text style={{ fontFamily: F.display, fontSize: size * 0.21, color: '#fff' }}>{t('day_n', { n: day })}</Text>
      <Text style={{ fontFamily: F.semi, fontSize: 11, color: '#fff' }}>{t('of_n', { n: len })}</Text>
    </View>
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
