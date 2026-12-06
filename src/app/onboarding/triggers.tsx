// 10b How you'll start SOS — explains the three ways before she ever needs them.
// Saves nothing sensitive: at most the on/off choice for the power-button trigger (TriggerPrefs).
import { useEffect, useState } from 'react'
import { View } from 'react-native'
import { router, type Href } from 'expo-router'
import { Hand, Power, Smartphone } from 'lucide-react-native'
import { Step } from '@/components/onboarding'
import { Button, Card, Divider, Row, Small, Tag } from '@/components/ui'
import { PowerPress } from '@/components/illustrations'
import { SosGesture } from '../../../modules/sos-gesture'
import { getTriggerPrefs, saveTriggerPrefs } from '@/lib/storage'
import { useBreakpoint } from '@/lib/responsive'
import { useLang } from '@/lib/i18n'
import { S } from '@/theme'

export default function Triggers() {
  const { t } = useLang()
  const { scale } = useBreakpoint()
  const native = SosGesture.available // false in Expo Go, on iOS and on web — the row then only explains
  const [power, setPower] = useState(false)
  useEffect(() => { getTriggerPrefs().then((p) => setPower(p.power)) }, [])

  async function turnOnPower() {
    await saveTriggerPrefs({ ...(await getTriggerPrefs()), power: true })
    SosGesture.start()
    setPower(true)
  }

  return (
    <Step step={5} title={t('ob_trig_title')} sub={t('ob_trig_sub')} cta={power ? t('next') : t('ob_trig_later')} onNext={() => router.push('/onboarding/privacy' as Href)}>
      <View style={{ alignItems: 'center' }}><PowerPress size={scale(140)} /></View>
      <Card style={{ gap: S.xs }}>
        <Row Icon={Hand} tint="coral" title={t('hold_sos')} sub={t('hold_3')} />
        <Divider />
        <Row Icon={Power} tint="lilac" title={t('trig_power')} sub={t('trig_power_sub')} right={power ? <View><Tag label={t('on')} tint="mint" /></View> : undefined} />
        {!native ? <View style={{ marginBottom: S.sm }}><Tag label={t('trig_dev_only')} tint="butter" /></View> : !power ? <Button small variant="soft" label={t('set_up')} onPress={turnOnPower} style={{ marginBottom: S.sm }} /> : null}
        <Divider />
        <Row Icon={Smartphone} tint="mint" title={t('trig_phone')} sub={t('trig_phone_sub')} />
      </Card>
      <Small>{t('trig_cancel_note')}</Small>
    </Step>
  )
}
