// 40 Profile & Settings + 46 Delete data
import { useEffect, useState } from 'react'
import { Alert, Pressable, ScrollView, Switch, Text, TextInput, View } from 'react-native'
import { router, type Href } from 'expo-router'
import AsyncStorage from '@react-native-async-storage/async-storage'
import { ChevronLeft, ChevronRight, Trash2, Power, Baby } from 'lucide-react-native'
import { Screen, H1, Body, Card } from '@/components/ui'
import { Choice } from '@/components/onboarding'
import { LANGS, setLang, useLang, type Key } from '@/lib/i18n'
import { getProfile, saveProfile, type LifeStage, type Profile } from '@/lib/storage'
import { getEffectiveCycle } from '@/lib/logs'
import { scheduleReminders, cancelReminders } from '@/lib/reminders'
import { getDiscreetPin, setDiscreetPin, isValidPin, setUnlocked } from '@/lib/discreet'
import { Button } from '@/components/ui'
import { C, F } from '@/theme'

const STAGES: { id: LifeStage; key: Key }[] = [
  { id: 'teen', key: 'st_teen' }, { id: 'young', key: 'st_young' }, { id: 'married', key: 'st_married' }, { id: 'ttc', key: 'st_ttc' },
  { id: 'pregnant', key: 'st_pregnant' }, { id: 'postpartum', key: 'st_postpartum' }, { id: 'menopause', key: 'st_menopause' },
]
const PREFS = 'hs.prefs'

export default function Settings() {
  const { lang, t } = useLang()
  const [profile, setProfile] = useState<Profile | null>(null)
  const [prefs, setPrefs] = useState({ water: false, period: false })
  const [notifOff, setNotifOff] = useState(false)
  const [pinOn, setPinOn] = useState(false)
  const [pin, setPin] = useState('')

  useEffect(() => {
    getProfile().then(setProfile)
    getDiscreetPin().then((p) => setPinOn(!!p))
    AsyncStorage.getItem(PREFS).then((r) => r && setPrefs(JSON.parse(r)))
  }, [])

  async function setStage(s: LifeStage) {
    const p: Profile = { ...(profile ?? { onboarded: true }), onboarded: true, lifeStage: s }
    setProfile(p); await saveProfile(p)
  }
  async function setName(name: string) {
    const p: Profile = { ...(profile ?? { onboarded: true, lifeStage: 'young' }), name }
    setProfile(p); await saveProfile(p)
  }
  async function toggle(k: 'water' | 'period', v: boolean) {
    const next = { ...prefs, [k]: v }
    setPrefs(next); await AsyncStorage.setItem(PREFS, JSON.stringify(next))
    if (!next.water && !next.period) { await cancelReminders(); setNotifOff(false); return }
    const ok = await scheduleReminders({ ...next, cycle: await getEffectiveCycle() })
    setNotifOff(!ok)
  }
  function confirmDelete() {
    Alert.alert(t('delete_all'), t('delete_confirm'), [
      { text: t('cancel'), style: 'cancel' },
      { text: t('delete'), style: 'destructive', onPress: async () => { await cancelReminders(); await setDiscreetPin(null); await AsyncStorage.clear(); await setLang('en'); router.replace('/onboarding' as Href) } },
    ])
  }

  return (
    <Screen>
      <ScrollView contentContainerStyle={{ padding: 20, gap: 14 }}>
        <Pressable onPress={() => router.back()} accessibilityLabel="Back"><ChevronLeft color={C.berry} /></Pressable>
        <H1>{t('settings')}</H1>

        <Text style={{ fontFamily: F.bold, color: C.berry, fontSize: 16 }}>{t('your_name')}</Text>
        <TextInput value={profile?.name ?? ''} onChangeText={setName} placeholder="Riya" placeholderTextColor={C.muted} autoCapitalize="words"
          style={{ backgroundColor: C.white, borderRadius: 14, padding: 12, fontFamily: F.body, fontSize: 15, color: C.berry, borderWidth: 1, borderColor: C.coralSoft }} />

        <Text style={{ fontFamily: F.bold, color: C.berry, fontSize: 16 }}>{t('sos_ways')}</Text>
        <Card style={{ gap: 4 }}>
          <Pressable onPress={() => router.push('/sos-triggers' as Href)} style={{ flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 6 }}>
            <Power color={C.coralDark} size={20} />
            <View style={{ flex: 1 }}>
              <Text style={{ fontFamily: F.bold, color: C.berry }}>{t('trig_power')}</Text>
              <Text style={{ fontFamily: F.body, color: C.muted, fontSize: 13 }}>{t('trig_power_sub')}</Text>
            </View>
            <ChevronRight color={C.muted} size={18} />
          </Pressable>
        </Card>

        <Text style={{ fontFamily: F.bold, color: C.berry, fontSize: 16 }}>{t('language')}</Text>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          {LANGS.map((l) => <View key={l.code} style={{ width: '31%' }}><Choice label={l.label} selected={lang === l.code} onPress={() => setLang(l.code)} /></View>)}
        </View>

        <Text style={{ fontFamily: F.bold, color: C.berry, fontSize: 16, marginTop: 6 }}>{t('life_stage')}</Text>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          {STAGES.map((s) => <View key={s.id} style={{ width: '48%' }}><Choice label={t(s.key)} selected={profile?.lifeStage === s.id} onPress={() => setStage(s.id)} /></View>)}
        </View>

        {(profile?.lifeStage === 'pregnant' || profile?.lifeStage === 'postpartum') && (
          <Pressable onPress={() => router.push('/expecting' as Href)}>
            <Card bg={C.lilac} style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
              <Baby color={C.lilacInk} size={22} />
              <Text style={{ fontFamily: F.bold, color: C.lilacInk, flex: 1 }}>{profile.lifeStage === 'pregnant' ? t('due_date') : t('birth_date')} · {t('exp_hospital')}</Text>
              <ChevronRight color={C.lilacInk} size={18} />
            </Card>
          </Pressable>
        )}

        <Text style={{ fontFamily: F.bold, color: C.berry, fontSize: 16, marginTop: 6 }}>{t('reminders')}</Text>
        <Card style={{ gap: 12 }}>
          <Row label={t('rem_water')} value={prefs.water} onChange={(v) => toggle('water', v)} />
          <Row label={t('rem_period')} value={prefs.period} onChange={(v) => toggle('period', v)} />
          {notifOff && <Body style={{ color: C.coralDark, fontSize: 13 }}>{t('rem_off')}</Body>}
        </Card>

        <Text style={{ fontFamily: F.bold, color: C.berry, fontSize: 16, marginTop: 6 }}>{t('disc_title')}</Text>
        <Card style={{ gap: 10 }}>
          <Body style={{ color: C.muted }}>{t('disc_sub')}</Body>
          {pinOn ? (
            <>
              <Body style={{ color: C.mintInk, fontFamily: F.bold }}>✓ {t('disc_on')}</Body>
              <Row label={t('disc_title')} value onChange={async () => { await setDiscreetPin(null); setPinOn(false) }} />
            </>
          ) : (
            <View style={{ flexDirection: 'row', gap: 10, alignItems: 'center' }}>
              <TextInput value={pin} onChangeText={(v) => setPin(v.replace(/\D/g, '').slice(0, 4))} keyboardType="number-pad" secureTextEntry placeholder={t('disc_pin')} placeholderTextColor={C.muted}
                style={{ flex: 1, backgroundColor: C.bg, borderRadius: 14, padding: 12, fontFamily: F.body, color: C.berry }} />
              <Button label={t('disc_set')} disabled={!isValidPin(pin)} style={{ paddingHorizontal: 18, opacity: isValidPin(pin) ? 1 : 0.5 }}
                onPress={async () => { await setDiscreetPin(pin); setUnlocked(true); setPin(''); setPinOn(true) }} />
            </View>
          )}
        </Card>

        <Text style={{ fontFamily: F.bold, color: C.berry, fontSize: 16, marginTop: 6 }}>{t('your_data')}</Text>
        <Card style={{ gap: 10 }}>
          <Body style={{ color: C.muted }}>{t('data_note')}</Body>
          <Pressable onPress={confirmDelete} style={{ flexDirection: 'row', alignItems: 'center', gap: 8, paddingVertical: 6 }}>
            <Trash2 color={C.coralDark} size={20} />
            <Text style={{ fontFamily: F.bold, color: C.coralDark }}>{t('delete_all')}</Text>
          </Pressable>
        </Card>
        <Body style={{ color: C.muted, fontSize: 12, textAlign: 'center' }}>HerSafety · v1.0 · open source (MIT)</Body>
      </ScrollView>
    </Screen>
  )
}

function Row({ label, value, onChange }: { label: string; value: boolean; onChange: (v: boolean) => void }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center' }}>
      <Text style={{ fontFamily: F.semi, color: C.berry, flex: 1 }}>{label}</Text>
      <Switch value={value} onValueChange={onChange} trackColor={{ true: C.coral, false: C.coralSoft }} thumbColor="#fff" />
    </View>
  )
}
