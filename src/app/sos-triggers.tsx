// Ways to start SOS — power ×2 (headline), Quick Settings tile, phone's own Emergency SOS
// (always-works layer), shake (advanced), silent mode, practice. Honest copy: says what works where.
import { useEffect, useState } from 'react'
import { Linking, Platform, ScrollView, Switch, Text, View } from 'react-native'
import { router, type Href } from 'expo-router'
import { Power, Smartphone, Vibrate, BellOff, FlaskConical, BatteryWarning, ExternalLink, LayoutGrid } from 'lucide-react-native'
import { Screen, TopBar, Body, Card, Button, Row, Small, Tag, Divider, Label } from '@/components/ui'
import { PowerPress } from '@/components/illustrations'
import { SosGesture } from '../../modules/sos-gesture'
import { getTriggerPrefs, saveTriggerPrefs, DEFAULT_TRIGGERS, type TriggerPrefs } from '@/lib/storage'
import { useLang } from '@/lib/i18n'
import { C, F, S, T } from '@/theme'

export default function SosTriggers() {
  const { t } = useLang()
  const [prefs, setPrefs] = useState<TriggerPrefs>(DEFAULT_TRIGGERS)
  const [fsi, setFsi] = useState(true)
  const native = SosGesture.available

  useEffect(() => {
    getTriggerPrefs().then(setPrefs)
    setFsi(SosGesture.canUseFullScreenIntent())
  }, [])

  async function set<K extends keyof TriggerPrefs>(k: K, v: TriggerPrefs[K]) {
    const next = { ...prefs, [k]: v }
    setPrefs(next)
    await saveTriggerPrefs(next)
    if (k === 'power' && native) { if (v) SosGesture.start(); else SosGesture.stop() }
    if (k === 'silent') SosGesture.setSilent(!!v)
  }

  const sw = (on: boolean, fn: (v: boolean) => void, disabled = false) => (
    <Switch value={on} onValueChange={fn} disabled={disabled} trackColor={{ true: C.coral, false: C.line }} thumbColor={C.white} />
  )

  return (
    <Screen>
      <TopBar title={t('sos_ways')} />
      <ScrollView contentContainerStyle={{ padding: S.xl, gap: S.lg, paddingBottom: 48 }}>
        <View style={{ alignItems: 'center' }}><PowerPress size={150} /></View>

        {/* 1. Power button ×2 */}
        <Card style={{ gap: S.sm }}>
          <Row Icon={Power} tint="coral" title={t('trig_power')} sub={t('trig_power_sub')} right={sw(prefs.power, (v) => set('power', v), !native)} />
          {!native && <Tag label={t('trig_dev_only')} tint="butter" />}
          <Body muted style={{ fontSize: T.small, lineHeight: 19 }}>{t('trig_power_how')}</Body>
          <Small>{t('trig_cancel_note')}</Small>
          {native && prefs.power && !fsi && Platform.OS === 'android' && (
            <Button small variant="soft" icon={ExternalLink} label={t('fsi_allow')} onPress={() => SosGesture.openFullScreenIntentSettings()} />
          )}
          {native && prefs.power && (
            <View style={{ flexDirection: 'row', gap: 8, alignItems: 'flex-start', backgroundColor: C.butter, borderRadius: 16, padding: 12 }}>
              <BatteryWarning color={C.butterInk} size={18} />
              <View style={{ flex: 1, gap: 8 }}>
                <Text style={{ fontFamily: F.body, color: C.butterInk, fontSize: T.small, lineHeight: 18 }}>{t('battery_note')}</Text>
                <Button small variant="white" label={t('open_settings')} onPress={() => SosGesture.openBatterySettings()} />
              </View>
            </View>
          )}
        </Card>

        {/* 2. Quick Settings tile (+ the SOS button on the always-on notification) */}
        <Card style={{ gap: S.sm }}>
          <Row Icon={LayoutGrid} tint="sky" title={t('tile_title')} sub={t('tile_sub')} />
          {!native && <Tag label={t('trig_dev_only')} tint="butter" />}
          <View style={{ backgroundColor: C.sky, borderRadius: 16, padding: 12 }}>
            <Label color={C.skyInk} style={{ fontSize: T.small }}>{t('tile_how')}</Label>
          </View>
          <Small>{t('tile_notif')}</Small>
        </Card>

        {/* 3. Phone's own Emergency SOS */}
        <Card style={{ gap: S.sm }}>
          <Row Icon={Smartphone} tint="mint" title={t('trig_phone')} sub={t('trig_phone_sub')} />
          <Body muted style={{ fontSize: T.small, lineHeight: 19 }}>{t('trig_phone_how')}</Body>
          <View style={{ backgroundColor: C.mint, borderRadius: 16, padding: 12 }}>
            <Label color={C.mintInk} style={{ fontSize: T.small }}>{t('trig_phone_steps')}</Label>
          </View>
          <Button small variant="soft" icon={ExternalLink} label={t('open_settings')}
            onPress={() => { if (!(native && SosGesture.openEmergencySosSettings())) Linking.openSettings().catch(() => {}) }} />
        </Card>

        {/* 4. Silent */}
        <Card>
          <Row Icon={BellOff} tint="lilac" title={t('trig_silent')} sub={t('trig_silent_sub')} right={sw(prefs.silent, (v) => set('silent', v))} />
        </Card>

        {/* 5. Practice */}
        <Card style={{ gap: S.sm }}>
          <Row Icon={FlaskConical} tint="butter" title={t('trig_test')} sub={t('trig_test_sub')} />
          <Button small label={t('trig_test')} onPress={() => router.push('/sos?test=1&auto=1&src=test' as Href)} />
        </Card>

        {/* Advanced */}
        <Small style={{ marginTop: S.sm }}>{t('advanced').toUpperCase()}</Small>
        <Card>
          <Row Icon={Vibrate} tint="peach" title={t('trig_shake')} sub={t('trig_shake_sub')} right={sw(prefs.shake, (v) => set('shake', v))} />
          <Divider />
          <Small style={{ marginTop: 8 }}>{t('shake_hint')}</Small>
        </Card>
      </ScrollView>
    </Screen>
  )
}
