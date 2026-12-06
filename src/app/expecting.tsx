// Expecting / After-birth mode — safety first for pregnant women and new mothers.
// Week counter, this-trimester safety tips, WHO danger signs with one-tap SOS, hospital preset.
import { useEffect, useState } from 'react'
import { ScrollView, Text, TextInput, View, Pressable } from 'react-native'
import { router, type Href } from 'expo-router'
import { Hospital, Siren, Phone, Search, Check, CalendarDays } from 'lucide-react-native'
import { Screen, TopBar, Body, Card, Button, Row, Small, Label, Progress, TintCard } from '@/components/ui'
import { ExpectingMom } from '@/components/illustrations'
import { getProfile, saveProfile, type Profile } from '@/lib/storage'
import { weeksFromDueDate, daysToDue, trimester, SAFETY_BY_TRIMESTER, DANGER_SIGNS, weeksSinceBirth, postpartumTips } from '@/lib/pregnancy'
import { searchPlaces, type PlaceHit } from '@/lib/route'
import { currentPosition, call } from '@/lib/sos'
import { useLang } from '@/lib/i18n'
import { C, F, S, T, TINT } from '@/theme'

const isDate = (s: string) => /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(Date.parse(s))

export default function Expecting() {
  const { t } = useLang()
  const [p, setP] = useState<Profile | null>(null)
  const [date, setDate] = useState('')
  const [q, setQ] = useState('')
  const [hits, setHits] = useState<PlaceHit[]>([])

  useEffect(() => { getProfile().then((x) => { setP(x); setDate(x?.lifeStage === 'postpartum' ? x.birthDate ?? '' : x?.dueDate ?? '') }) }, [])

  useEffect(() => {
    if (q.trim().length < 3) { setHits([]); return }
    let live = true
    const id = setTimeout(async () => {
      const here = await currentPosition(3000)
      try { const r = await searchPlaces(q, here ? { lat: here.lat, lon: here.lon } : null); if (live) setHits(r.slice(0, 5)) } catch { if (live) setHits([]) }
    }, 500)
    return () => { live = false; clearTimeout(id) }
  }, [q])

  if (!p) return <Screen><TopBar /></Screen>
  const after = p.lifeStage === 'postpartum'

  async function save(patch: Partial<Profile>) {
    const next = { ...p!, ...patch }
    setP(next); await saveProfile(next)
  }
  async function saveDate() {
    if (!isDate(date)) return
    await save(after ? { birthDate: date } : { dueDate: date })
  }

  const weeks = after ? (p.birthDate ? weeksSinceBirth(p.birthDate) : 0) : (p.dueDate ? weeksFromDueDate(p.dueDate) : 0)
  const tri = trimester(weeks)
  const days = p.dueDate ? daysToDue(p.dueDate) : null
  const tips = after ? postpartumTips(weeks) : SAFETY_BY_TRIMESTER[tri]
  const lilac = TINT.lilac

  return (
    <Screen>
      <TopBar title={after ? t('exp_after', { n: weeks }) : t('exp_title', { n: weeks })} />
      <ScrollView contentContainerStyle={{ padding: S.xl, gap: S.lg, paddingBottom: 48 }}>
        <Card bg={lilac.bg} style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          <View style={{ flex: 1, gap: 6 }}>
            {!after && <Small color={lilac.ink}>{t('exp_tri', { n: tri })}</Small>}
            <Text style={{ fontFamily: F.display, fontSize: T.hero, color: lilac.ink }}>{weeks} <Text style={{ fontSize: T.h3 }}>wk</Text></Text>
            {!after && days != null && <Small color={lilac.ink}>{days > 0 ? t('exp_due', { n: days }) : t('exp_due_today')}</Small>}
            {!after && <Progress value={weeks} max={40} color={lilac.ink} />}
          </View>
          <ExpectingMom size={120} />
        </Card>

        {/* Date */}
        <Card style={{ gap: S.sm }}>
          <Row Icon={CalendarDays} tint="sky" title={after ? t('birth_date') : t('due_date')} sub={!p.dueDate && !after ? t('exp_set_due') : t('date_hint')} />
          <View style={{ flexDirection: 'row', gap: 8 }}>
            <TextInput value={date} onChangeText={setDate} placeholder="2027-03-15" placeholderTextColor={C.muted} keyboardType="numbers-and-punctuation"
              style={{ flex: 1, backgroundColor: C.bg, borderRadius: 14, padding: 12, fontFamily: F.body, fontSize: T.body, color: C.berry, borderWidth: 1, borderColor: C.line }} />
            <Button small label="OK" variant="soft" icon={Check} onPress={saveDate} disabled={!isDate(date)} />
          </View>
        </Card>

        {/* Danger signs → one tap SOS */}
        {!after && (
          <TintCard tint="coral" style={{ gap: S.md }}>
            <Row Icon={Siren} tint="coral" title={t('exp_danger')} sub={t('exp_danger_sub')} />
            <Label color={C.coralDark} style={{ fontSize: T.small }}>{t('exp_danger_list')}</Label>
            <View style={{ gap: 6 }}>
              {DANGER_SIGNS.map((d) => (
                <View key={d.id} style={{ flexDirection: 'row', gap: 8, alignItems: 'center' }}>
                  <View style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: C.coralDark }} />
                  <Text style={{ fontFamily: F.body, color: C.coralDark, fontSize: T.body, flex: 1 }}>{d.en}</Text>
                </View>
              ))}
            </View>
            <Button label={t('exp_call')} icon={Phone} onPress={() => router.push('/sos?auto=1&src=button' as Href)} />
          </TintCard>
        )}

        {/* Hospital preset */}
        <Card style={{ gap: S.sm }}>
          <Row Icon={Hospital} tint="mint" title={t('exp_hospital')} sub={p.hospital ? p.hospital.name : 'Search and save your hospital once'} />
          {p.hospital ? (
            <Button small label={t('exp_hospital')} variant="soft" onPress={() => router.push('/safewalk?preset=hospital' as Href)} />
          ) : null}
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: C.bg, borderRadius: 14, paddingHorizontal: 12, borderWidth: 1, borderColor: C.line }}>
            <Search color={C.muted} size={18} />
            <TextInput value={q} onChangeText={setQ} placeholder="e.g. Sassoon Hospital" placeholderTextColor={C.muted}
              style={{ flex: 1, paddingVertical: 12, fontFamily: F.body, fontSize: T.body, color: C.berry }} />
          </View>
          {hits.map((h) => (
            <Pressable key={`${h.lat},${h.lon}`} onPress={async () => { await save({ hospital: { name: h.name, lat: h.lat, lon: h.lon } }); setQ(''); setHits([]) }}
              style={{ paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: C.line }}>
              <Text style={{ fontFamily: F.bold, color: C.berry }}>{h.name}</Text>
              <Small>{h.detail}</Small>
            </Pressable>
          ))}
        </Card>

        {/* Tips */}
        <Card style={{ gap: S.sm }}>
          <Label>{after ? t('exp_after_tips') : t('exp_tips')}</Label>
          {tips.map((tip, i) => (
            <View key={i} style={{ flexDirection: 'row', gap: 10 }}>
              <View style={{ width: 24, height: 24, borderRadius: 12, backgroundColor: C.lilac, alignItems: 'center', justifyContent: 'center' }}>
                <Text style={{ fontFamily: F.bold, color: C.lilacInk, fontSize: 12 }}>{i + 1}</Text>
              </View>
              <Body style={{ flex: 1 }}>{tip}</Body>
            </View>
          ))}
          {after && <Button small variant="soft" icon={Phone} label={t('exp_helpline')} onPress={() => call('14416')} />}
          <Small>{t('not_medical')}</Small>
        </Card>
      </ScrollView>
    </Screen>
  )
}
