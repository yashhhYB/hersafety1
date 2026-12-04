// Safety Circle (working) + 35–38 Guardian Network (working demo with sample guardians, clearly labelled).
// Real launch (spec 05): Supabase guardians/alerts tables, DigiLocker ID check, Expo push, moderation.
import { useEffect, useState } from 'react'
import { Pressable, ScrollView, Text, TextInput, View } from 'react-native'
import * as Haptics from 'expo-haptics'
import { BadgeCheck, Trash2, Flag, MapPin, ShieldCheck } from 'lucide-react-native'
import { Screen, H1, Body, Button, Card } from '@/components/ui'
import { CircleOfWomen } from '@/components/illustrations'
import { getContacts, saveContacts, getProfile, type Contact } from '@/lib/storage'
import { call } from '@/lib/sos'
import { useLang } from '@/lib/i18n'
import { C, F } from '@/theme'

const DEMO = [
  { name: 'Priya S.', km: 0.6, min: 4, helped: 12 },
  { name: 'Ayesha K.', km: 1.1, min: 8, helped: 5 },
  { name: 'Kavita M.', km: 1.7, min: 11, helped: 21 },
]
type Flow = 'idle' | 'waiting' | 'offer' | 'accepted'

export default function Guardians() {
  const { t } = useLang()
  const [list, setList] = useState<Contact[]>([])
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [flow, setFlow] = useState<Flow>('idle')
  const [teen, setTeen] = useState(false)
  const [applied, setApplied] = useState(false)
  const [reported, setReported] = useState<string | null>(null)

  useEffect(() => {
    getContacts().then(setList)
    getProfile().then((p) => setTeen(p?.lifeStage === 'teen'))
  }, [])

  async function add() {
    const p = phone.replace(/[^\d+]/g, '')
    if (!name.trim() || p.length < 10 || list.length >= 5) return
    const next = [...list, { name: name.trim(), phone: p }]
    setList(next); await saveContacts(next); setName(''); setPhone('')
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
  const input = { backgroundColor: C.white, borderRadius: 16, padding: 14, fontFamily: F.body, fontSize: 15, color: C.berry, borderWidth: 1, borderColor: C.coralSoft } as const
  const g = DEMO[0]

  return (
    <Screen>
      <ScrollView contentContainerStyle={{ padding: 20, gap: 14 }} keyboardShouldPersistTaps="handled">
        <View style={{ alignItems: 'center' }}><CircleOfWomen size={220} /></View>
        <H1>{t('my_circle')}</H1>
        <Body style={{ color: C.muted }}>{t('ob_circle_sub')}</Body>

        {list.map((c, i) => (
          <Card key={i} style={{ flexDirection: 'row', alignItems: 'center' }}>
            <View style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: C.coralSoft, alignItems: 'center', justifyContent: 'center', marginRight: 12 }}>
              <Text style={{ fontFamily: F.bold, color: C.coralDark }}>{c.name.slice(0, 1).toUpperCase()}</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={{ fontFamily: F.bold, color: C.berry }}>{c.name}</Text>
              <Text style={{ fontFamily: F.body, color: C.muted }}>{c.phone}</Text>
            </View>
            <Pressable onPress={() => remove(i)} accessibilityLabel={`Remove ${c.name}`}><Trash2 color={C.coralDark} size={22} /></Pressable>
          </Card>
        ))}
        {list.length < 5 && (
          <>
            <TextInput placeholder={t('name')} placeholderTextColor={C.muted} value={name} onChangeText={setName} style={input} />
            <TextInput placeholder={t('phone')} placeholderTextColor={C.muted} keyboardType="phone-pad" value={phone} onChangeText={setPhone} style={input} />
            <Button label={`+ ${t('add')}`} variant="soft" onPress={add} />
          </>
        )}

        {!teen && (
          <>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 14 }}>
              <BadgeCheck color={C.lilacInk} size={26} />
              <Text style={{ fontFamily: F.display, fontSize: 24, color: C.berry }}>{t('gn_title')}</Text>
            </View>
            <Body style={{ color: C.muted }}>{t('gn_sub')}</Body>
            <View style={{ alignSelf: 'flex-start', backgroundColor: C.butter, borderRadius: 999, paddingHorizontal: 12, paddingVertical: 4 }}>
              <Text style={{ fontFamily: F.semi, fontSize: 12, color: C.butterInk }}>{t('gn_demo')}</Text>
            </View>

            {DEMO.map((d) => (
              <Card key={d.name} style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                <View style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: C.lilac, alignItems: 'center', justifyContent: 'center' }}>
                  <Text style={{ fontFamily: F.bold, color: C.lilacInk }}>{d.name[0]}</Text>
                </View>
                <View style={{ flex: 1 }}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                    <Text style={{ fontFamily: F.bold, color: C.berry }}>{d.name}</Text>
                    <ShieldCheck color={C.mintInk} size={16} />
                  </View>
                  <Text style={{ fontFamily: F.body, color: C.muted, fontSize: 12 }}>~{d.km} km · helped {d.helped}×</Text>
                </View>
                <Pressable onPress={() => setReported(d.name)} accessibilityLabel={t('gn_report')} style={{ padding: 6 }}>
                  <Flag color={reported === d.name ? C.coral : C.muted} size={18} />
                </Pressable>
              </Card>
            ))}
            {reported && <Body style={{ color: C.coralDark, fontSize: 13 }}>✓ {t('gn_report')}: {reported}</Body>}

            {flow === 'idle' && <Button label={t('gn_request')} onPress={requestHelp} />}
            {flow === 'waiting' && <Card bg={C.lilac}><Body style={{ color: C.lilacInk }}>{t('gn_waiting')}</Body></Card>}
            {flow === 'offer' && (
              <Card bg={C.lilac} style={{ gap: 10 }}>
                <Text style={{ fontFamily: F.bold, fontSize: 16, color: C.lilacInk }}>{t('gn_coming', { name: g.name, n: g.min })}</Text>
                <View style={{ flexDirection: 'row', gap: 6, alignItems: 'center' }}>
                  <MapPin color={C.lilacInk} size={16} />
                  <Body style={{ color: C.lilacInk, flex: 1, fontSize: 13 }}>{t('gn_approx')}</Body>
                </View>
                <View style={{ flexDirection: 'row', gap: 10 }}>
                  <Button label={t('gn_accept')} style={{ flex: 1 }} onPress={() => setFlow('accepted')} />
                  <Button label={t('gn_decline')} variant="white" style={{ flex: 1 }} onPress={() => setFlow('idle')} />
                </View>
              </Card>
            )}
            {flow === 'accepted' && (
              <Card bg={C.mint} style={{ gap: 10 }}>
                <Body style={{ color: C.mintInk, fontFamily: F.bold }}>{t('gn_accepted', { name: g.name })}</Body>
                <Button label={t('call_112')} onPress={() => call('112')} />
                <Button label="OK" variant="white" onPress={() => setFlow('idle')} />
              </Card>
            )}

            <Card style={{ gap: 8, marginTop: 6 }}>
              <Text style={{ fontFamily: F.bold, color: C.berry, fontSize: 16 }}>{t('gn_become')}</Text>
              <Body style={{ color: C.muted, fontSize: 13 }}>{t('gn_rules')}</Body>
              {applied ? <Body style={{ color: C.mintInk }}>{t('gn_applied')}</Body> : <Button label={t('gn_become')} variant="soft" onPress={() => setApplied(true)} />}
            </Card>
          </>
        )}
      </ScrollView>
    </Screen>
  )
}
