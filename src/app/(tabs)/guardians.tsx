// Circle (people who get your SOS) + Guardian Network (v3 design: nearby verified women; demo data labelled).
// Real launch (spec 05 / v2 plan C): Supabase guardians/alerts tables, ID check, Expo push, moderation.
import { useCallback, useState } from 'react'
import { Pressable, ScrollView, Switch, Text, TextInput, View } from 'react-native'
import { useFocusEffect, router, type Href } from 'expo-router'
import * as Haptics from 'expo-haptics'
import { Trash2, Flag, MapPin, ShieldCheck, UserPlus, Phone } from 'lucide-react-native'
import { Screen, H1, Body, Button, Card, Avatar, SectionTitle, Small, Tag, Label, TintCard, Row } from '@/components/ui'
import { CircleOfWomen, GuardianBadge, GuardianMap } from '@/components/illustrations'
import { getContacts, saveContacts, getProfile, type Contact } from '@/lib/storage'
import { call } from '@/lib/sos'
import { useLang } from '@/lib/i18n'
import { C, F, S, T } from '@/theme'

const DEMO = [
  { name: 'Priya S.', km: 0.6, min: 4, helped: 12 },
  { name: 'Ayesha K.', km: 1.1, min: 8, helped: 5 },
  { name: 'Kavita M.', km: 1.7, min: 11, helped: 21 },
]
type Flow = 'idle' | 'waiting' | 'offer' | 'accepted'
const TINTS = ['coral', 'lilac', 'mint', 'butter', 'sky'] as const

export default function Guardians() {
  const { t } = useLang()
  const [list, setList] = useState<Contact[]>([])
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [adding, setAdding] = useState(false)
  const [flow, setFlow] = useState<Flow>('idle')
  const [teen, setTeen] = useState(false)
  const [applied, setApplied] = useState(false)
  const [avail, setAvail] = useState(false)
  const [reported, setReported] = useState<string | null>(null)

  useFocusEffect(useCallback(() => {
    getContacts().then((c) => { setList(c); setAdding(c.length === 0) })
    getProfile().then((p) => setTeen(p?.lifeStage === 'teen'))
  }, []))

  async function add() {
    const p = phone.replace(/[^\d+]/g, '')
    if (!name.trim() || p.length < 10 || list.length >= 5) return
    const next = [...list, { name: name.trim(), phone: p }]
    setList(next); await saveContacts(next); setName(''); setPhone(''); setAdding(false)
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {})
  }
  async function remove(i: number) {
    const next = list.filter((_, j) => j !== i)
    setList(next); await saveContacts(next)
  }
  function requestHelp() {
    setFlow('waiting')
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium)
    setTimeout(() => { setFlow('offer'); Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success) }, 2500)
  }
  const input = { backgroundColor: C.white, borderRadius: 14, padding: 13, fontFamily: F.body, fontSize: T.body, color: C.berry, borderWidth: 1, borderColor: C.line } as const
  const g = DEMO[0]

  return (
    <Screen>
      <ScrollView contentContainerStyle={{ padding: S.xl, gap: S.md, paddingBottom: 40 }} keyboardShouldPersistTaps="handled">
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <View style={{ flex: 1, gap: 4 }}>
            <H1>{t('my_circle')}</H1>
            <Body muted>{t('ob_circle_sub')}</Body>
          </View>
          <CircleOfWomen size={120} />
        </View>

        {list.map((c, i) => (
          <Card key={i} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12 }}>
            <Avatar name={c.name} tint={TINTS[i % TINTS.length]} size={44} />
            <View style={{ flex: 1 }}>
              <Label>{c.name}</Label>
              <Small>{c.phone}</Small>
            </View>
            <Pressable onPress={() => call(c.phone)} accessibilityLabel={`Call ${c.name}`} style={{ padding: 8, backgroundColor: C.mint, borderRadius: 999 }}><Phone color={C.mintInk} size={18} /></Pressable>
            <Pressable onPress={() => remove(i)} accessibilityLabel={`Remove ${c.name}`} style={{ padding: 8 }}><Trash2 color={C.muted} size={20} /></Pressable>
          </Card>
        ))}
        {list.length < 5 && (adding ? (
          <Card style={{ gap: 10 }}>
            <TextInput placeholder={t('name')} placeholderTextColor={C.muted} value={name} onChangeText={setName} style={input} autoCapitalize="words" />
            <TextInput placeholder={t('phone')} placeholderTextColor={C.muted} keyboardType="phone-pad" value={phone} onChangeText={setPhone} style={input} />
            <View style={{ flexDirection: 'row', gap: 10 }}>
              <Button label={t('add')} icon={UserPlus} style={{ flex: 1 }} onPress={add} />
              {list.length > 0 && <Button label={t('cancel')} variant="white" style={{ flex: 1 }} onPress={() => setAdding(false)} />}
            </View>
          </Card>
        ) : (
          <Button label={`+ ${t('add')}`} variant="soft" icon={UserPlus} onPress={() => setAdding(true)} />
        ))}

        {!teen && (
          <>
            <SectionTitle title={t('gn_title')} />
            <TintCard tint="lilac" style={{ gap: 10 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                <GuardianBadge size={52} />
                <View style={{ flex: 1 }}>
                  <Label color={C.lilacInk}>{t('gn_nearby_n', { n: 12 })}</Label>
                  <Small color={C.lilacInk}>{t('gn_resp', { n: 4 })}</Small>
                </View>
              </View>
              <Tag label={t('gn_demo')} tint="butter" />
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: 'rgba(255,255,255,0.6)', borderRadius: 16, paddingHorizontal: 12, paddingVertical: 8 }}>
                <Text style={{ fontFamily: F.semi, color: C.lilacInk, flex: 1 }}>{t('gn_avail')}</Text>
                <Switch value={avail} onValueChange={setAvail} trackColor={{ true: C.lilacInk, false: C.line }} thumbColor={C.white} />
              </View>
              {avail && (
                <Pressable onPress={() => router.push('/guardian-alert' as Href)} style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                  <GuardianMap size={44} />
                  <Text style={{ fontFamily: F.bold, color: C.lilacInk, flex: 1 }}>{t('ga_preview')}</Text>
                </Pressable>
              )}
            </TintCard>

            <Card style={{ gap: 6 }}>
              <Label>{t('gn_how')}</Label>
              {[t('gn_s1'), t('gn_s2'), t('gn_s3')].map((s, i) => (
                <View key={i} style={{ flexDirection: 'row', gap: 10, alignItems: 'flex-start', paddingVertical: 4 }}>
                  <View style={{ width: 24, height: 24, borderRadius: 12, backgroundColor: C.lilac, alignItems: 'center', justifyContent: 'center' }}><Text style={{ fontFamily: F.bold, color: C.lilacInk, fontSize: 12 }}>{i + 1}</Text></View>
                  <Body style={{ flex: 1 }}>{s}</Body>
                </View>
              ))}
            </Card>

            {DEMO.map((d, i) => (
              <Card key={d.name} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12 }}>
                <Avatar name={d.name} tint={TINTS[(i + 1) % TINTS.length]} size={44} />
                <View style={{ flex: 1 }}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                    <Label>{d.name}</Label>
                    <ShieldCheck color={C.mintInk} size={16} />
                  </View>
                  <Small>~{d.km} km · helped {d.helped}×</Small>
                </View>
                <Pressable onPress={() => setReported(d.name)} accessibilityLabel={t('gn_report')} style={{ padding: 6 }}>
                  <Flag color={reported === d.name ? C.coral : C.muted} size={18} />
                </Pressable>
              </Card>
            ))}
            {reported && <Small color={C.coralDark}>✓ {t('gn_report')}: {reported}</Small>}

            {flow === 'idle' && <Button label={t('gn_request')} onPress={requestHelp} />}
            {flow === 'waiting' && <TintCard tint="lilac"><Body style={{ color: C.lilacInk }}>{t('gn_waiting')}</Body></TintCard>}
            {flow === 'offer' && (
              <TintCard tint="lilac" style={{ gap: 10 }}>
                <Label color={C.lilacInk}>{t('gn_coming', { name: g.name, n: g.min })}</Label>
                <View style={{ flexDirection: 'row', gap: 6, alignItems: 'center' }}>
                  <MapPin color={C.lilacInk} size={16} />
                  <Body style={{ color: C.lilacInk, flex: 1, fontSize: T.small }}>{t('gn_approx')}</Body>
                </View>
                <View style={{ flexDirection: 'row', gap: 10 }}>
                  <Button label={t('gn_accept')} style={{ flex: 1 }} onPress={() => setFlow('accepted')} />
                  <Button label={t('gn_decline')} variant="white" style={{ flex: 1 }} onPress={() => setFlow('idle')} />
                </View>
              </TintCard>
            )}
            {flow === 'accepted' && (
              <TintCard tint="mint" style={{ gap: 10 }}>
                <Label color={C.mintInk}>{t('gn_accepted', { name: g.name })}</Label>
                <Button label={t('call_112')} onPress={() => call('112')} />
                <Button label="OK" variant="white" onPress={() => setFlow('idle')} />
              </TintCard>
            )}

            <Card style={{ gap: 8 }}>
              <Row Icon={ShieldCheck} tint="mint" title={t('gn_become')} sub={t('gn_rules')} />
              {applied ? <Body style={{ color: C.mintInk }}>{t('gn_applied')}</Body> : <Button label={t('gn_become')} variant="soft" onPress={() => setApplied(true)} />}
            </Card>
          </>
        )}
      </ScrollView>
    </Screen>
  )
}
