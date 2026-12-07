// Guardians — design v3 "Guardian network" artboard: title + sub, dark radar card ("12 guardians within 1 km"),
// availability toggle card, How it works (coral numbered steps), two tinted tiles (Become a guardian / See a guardian alert).
// Below: Your circle (the people who receive SOS) — add / call / remove. Demo numbers are tagged.
import { useCallback, useState } from 'react'
import { Pressable, ScrollView, Share, Switch, Text, TextInput, View } from 'react-native'
import Constants from 'expo-constants'
import { router, useFocusEffect, type Href } from 'expo-router'
import * as Haptics from 'expo-haptics'
import { ShieldCheck, Bell, Trash2, Phone, UserPlus, Send } from 'lucide-react-native'
import { Screen, Button, Card, Avatar, Small, Tag, Label, Body, TAB_CLEARANCE } from '@/components/ui'
import { GuardianRadar } from '@/components/illustrations'
import { getContacts, saveContacts, getProfile, type Contact } from '@/lib/storage'
import { call, buildInviteMessage, exampleSosMessage } from '@/lib/sos'
import { useLang } from '@/lib/i18n'
import { useBreakpoint } from '@/lib/responsive'
import { C, F, T } from '@/theme'

const TINTS = ['coral', 'lilac', 'mint', 'butter', 'sky'] as const

export default function Guardians() {
  const { t } = useLang()
  const { pad } = useBreakpoint()
  const [list, setList] = useState<Contact[]>([])
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [adding, setAdding] = useState(false)
  const [teen, setTeen] = useState(false)
  const [avail, setAvail] = useState(false)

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
  /** "Tell them": she picks the app (WhatsApp, SMS…) in the share sheet. Nothing is sent by HerSafety itself. */
  function tell() {
    const url = (Constants.expoConfig?.extra as { privacyPolicyUrl?: string } | undefined)?.privacyPolicyUrl
    Share.share({ message: buildInviteMessage(t('inv_msg'), t('inv_privacy'), url) }).catch(() => {})
  }
  const input = { backgroundColor: C.white, borderRadius: 14, padding: 13, fontFamily: F.body, fontSize: T.body, color: C.berry, borderWidth: 1, borderColor: C.line } as const

  return (
    <Screen>
      <ScrollView contentContainerStyle={{ paddingHorizontal: pad, paddingTop: 8, gap: 14, paddingBottom: TAB_CLEARANCE }} keyboardShouldPersistTaps="handled">
        <View style={{ gap: 4 }}>
          <Text style={{ fontFamily: F.display, fontSize: 30, color: C.berry }}>{t('guardians')}</Text>
          <Text style={{ fontFamily: F.semi, fontSize: 13, color: C.muted }}>{t('g_sub')}</Text>
        </View>

        {!teen && (
          <>
            {/* Radar card */}
            <View style={{ backgroundColor: C.berry, borderRadius: 28, padding: 18, flexDirection: 'row', alignItems: 'center', gap: 16 }}>
              <GuardianRadar size={130} />
              <View style={{ gap: 6, flex: 1 }}>
                <Text style={{ fontFamily: F.display, fontSize: 34, lineHeight: 36, color: '#fff' }}>12</Text>
                <Text style={{ fontFamily: F.bold, fontSize: 13, color: '#fff' }}>{t('g_within')}</Text>
                <Text style={{ fontFamily: F.body, fontSize: 12, color: '#D4CBE4' }}>{t('g_resp', { n: 4 })}</Text>
                <Tag label={t('gn_demo')} tint="butter" />
              </View>
            </View>

            {/* Availability */}
            <View style={{ backgroundColor: C.white, borderRadius: 22, paddingVertical: 14, paddingHorizontal: 16, flexDirection: 'row', alignItems: 'center', gap: 12, shadowColor: C.berry, shadowOpacity: 0.06, shadowRadius: 18, shadowOffset: { width: 0, height: 6 }, elevation: 2 }}>
              <View style={{ flex: 1, gap: 2 }}>
                <Text style={{ fontFamily: F.bold, fontSize: 14, color: C.berry }}>{t('gn_avail')}</Text>
                <Text style={{ fontFamily: F.body, fontSize: 12, color: C.muted }}>{avail ? t('g_avail_on') : t('g_avail_off')}</Text>
              </View>
              <Switch value={avail} onValueChange={setAvail} trackColor={{ true: C.mintInk, false: '#E3D6DC' }} thumbColor={C.white} />
            </View>

            {/* How it works */}
            <View style={{ gap: 8 }}>
              <Text style={{ fontFamily: F.bold, fontSize: 15, color: C.berry }}>{t('gn_how')}</Text>
              {[t('g_s1'), t('g_s2'), t('g_s3')].map((s, i) => (
                <View key={i} style={{ flexDirection: 'row', gap: 12, alignItems: 'flex-start' }}>
                  <View style={{ width: 26, height: 26, borderRadius: 13, backgroundColor: C.coral, alignItems: 'center', justifyContent: 'center' }}><Text style={{ fontFamily: F.bold, fontSize: 13, color: '#fff' }}>{i + 1}</Text></View>
                  <Text style={{ flex: 1, fontFamily: F.body, fontSize: 13, lineHeight: 19, color: C.berry }}>{s}</Text>
                </View>
              ))}
            </View>

            {/* Two tiles */}
            <View style={{ flexDirection: 'row', gap: 10 }}>
              <Pressable onPress={() => router.push('/become-guardian' as Href)} style={{ flex: 1, backgroundColor: C.coralSoft, borderRadius: 20, padding: 14, gap: 6 }}>
                <ShieldCheck color={C.coralDark} size={22} />
                <Text style={{ fontFamily: F.bold, fontSize: 14, color: C.berry }}>{t('g_become')}</Text>
                <Text style={{ fontFamily: F.body, fontSize: 11, color: C.muted }}>{t('g_become_b')}</Text>
              </Pressable>
              <Pressable onPress={() => router.push('/guardian-alert' as Href)} style={{ flex: 1, backgroundColor: C.lilac, borderRadius: 20, padding: 14, gap: 6 }}>
                <Bell color={C.lilacInk} size={22} />
                <Text style={{ fontFamily: F.bold, fontSize: 14, color: C.berry }}>{t('g_see')}</Text>
                <Text style={{ fontFamily: F.body, fontSize: 11, color: C.muted }}>{t('g_see_b')}</Text>
              </Pressable>
            </View>
          </>
        )}

        {/* Your circle */}
        <View style={{ gap: 2, marginTop: 6 }}>
          <Text style={{ fontFamily: F.bold, fontSize: 15, color: C.berry }}>{t('my_circle')}</Text>
          <Small>{t('ob_circle_sub')}</Small>
        </View>
        {list.map((c, i) => (
          <Card key={i} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12 }}>
            <Avatar name={c.name} tint={TINTS[i % TINTS.length]} size={44} />
            <View style={{ flex: 1 }}>
              <Label>{c.name}</Label>
              <Small>{c.phone}</Small>
            </View>
            <Pressable onPress={tell} accessibilityLabel={`${t('inv_tell')} — ${c.name}`} hitSlop={5} style={{ padding: 8, backgroundColor: C.lilac, borderRadius: 999 }}><Send color={C.lilacInk} size={18} /></Pressable>
            <Pressable onPress={() => call(c.phone)} accessibilityLabel={t('a11y_call', { name: c.name })} hitSlop={5} style={{ padding: 8, backgroundColor: C.mint, borderRadius: 999 }}><Phone color={C.mintInk} size={18} /></Pressable>
            <Pressable onPress={() => remove(i)} accessibilityLabel={t('a11y_remove', { name: c.name })} hitSlop={5} style={{ padding: 8 }}><Trash2 color={C.muted} size={20} /></Pressable>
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

        {/* What a contact actually gets — the real message builder with sample coordinates. */}
        <Card style={{ gap: 8 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <Label style={{ flex: 1 }}>{t('inv_preview_t')}</Label>
            <View><Tag label={t('inv_example')} tint="butter" /></View>
          </View>
          <View style={{ backgroundColor: C.lilac, borderRadius: 16, padding: 12 }}>
            <Body style={{ color: C.lilacInk, fontSize: 13, lineHeight: 19 }}>{exampleSosMessage()}</Body>
          </View>
          <Small>{t('inv_preview_note')}</Small>
        </Card>
      </ScrollView>
    </Screen>
  )
}
