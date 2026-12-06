// Guardian side of the network (design v3: Guardian alert → Guardian responding). Demo flow today;
// in production the request arrives by push from the Supabase `alerts` table (see spec 05 / v2 plan C).
import { useEffect, useState } from 'react'
import { ScrollView, Text, View } from 'react-native'
import { router } from 'expo-router'
import * as Haptics from 'expo-haptics'
import { Phone, Flag, Footprints, MapPin, CheckCircle2, ShieldCheck } from 'lucide-react-native'
import { Screen, TopBar, Body, Card, Button, Small, Label, Tag, TintCard, Row } from '@/components/ui'
import { GuardianMap, HelpingHands } from '@/components/illustrations'
import { call } from '@/lib/sos'
import { useLang } from '@/lib/i18n'
import { useBreakpoint } from '@/lib/responsive'
import { C, F, S, T } from '@/theme'

type Stage = 'alert' | 'onway' | 'arrived' | 'safe' | 'declined'
const DISTANCE_M = 320

export default function GuardianAlert() {
  const { t } = useLang()
  const { pad, scale } = useBreakpoint()
  const [stage, setStage] = useState<Stage>('alert')
  const [secs, setSecs] = useState(45)

  useEffect(() => { Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning).catch(() => {}) }, [])
  useEffect(() => {
    if (stage !== 'alert') return
    const id = setInterval(() => setSecs((s) => (s > 0 ? s - 1 : 0)), 1000)
    return () => clearInterval(id)
  }, [stage])

  const steps: { id: Stage; label: string; Icon: typeof Footprints }[] = [
    { id: 'onway', label: t('ga_onway'), Icon: Footprints },
    { id: 'arrived', label: t('ga_arrived'), Icon: MapPin },
    { id: 'safe', label: t('ga_safe'), Icon: CheckCircle2 },
  ]
  const idx = steps.findIndex((s) => s.id === stage)

  return (
    <Screen bg={stage === 'alert' ? C.berry : C.bg}>
      <TopBar title={t('gn_title')} right={<Tag label={t('gn_demo')} tint="butter" />} />
      <ScrollView contentContainerStyle={{ padding: pad, gap: S.lg, paddingBottom: 48 }}>
        {stage === 'alert' && (
          <>
            <View style={{ alignItems: 'center', gap: 8 }}>
              <GuardianMap size={scale(170)} />
              <Text style={{ fontFamily: F.display, fontSize: T.h1, color: '#fff', textAlign: 'center' }}>{t('ga_title')}</Text>
              <Body style={{ color: 'rgba(255,255,255,0.8)', textAlign: 'center' }}>{t('ga_sub', { m: DISTANCE_M })}</Body>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                <MapPin color="#fff" size={14} /><Small color="rgba(255,255,255,0.7)">{t('ga_area')}</Small>
              </View>
            </View>
            <Card bg="rgba(255,255,255,0.1)" flat style={{ gap: 4 }}>
              <Small color="rgba(255,255,255,0.7)">{t('ga_tips')}</Small>
            </Card>
            <Button label={`${t('ga_help')} · ${secs}s`} onPress={() => { setStage('onway'); Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy) }} style={{ paddingVertical: 20 }} />
            <Button label={t('ga_notnow')} variant="white" style={{ backgroundColor: 'rgba(255,255,255,0.12)', borderColor: 'rgba(255,255,255,0.25)' }} onPress={() => setStage('declined')} />
          </>
        )}

        {stage === 'declined' && (
          <Card style={{ alignItems: 'center', gap: 12, paddingVertical: 28 }}>
            <HelpingHands size={110} />
            <Body style={{ textAlign: 'center' }}>{t('ga_thanks')}</Body>
            <Button label="OK" variant="soft" onPress={() => router.back()} />
          </Card>
        )}

        {(stage === 'onway' || stage === 'arrived' || stage === 'safe') && (
          <>
            <TintCard tint="lilac" style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
              <View style={{ flex: 1, gap: 4 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}><ShieldCheck color={C.lilacInk} size={18} /><Label color={C.lilacInk}>{t('gn_coming', { name: 'You', n: 4 })}</Label></View>
                <Small color={C.lilacInk}>{t('gn_accepted', { name: 'you' })}</Small>
              </View>
              <GuardianMap size={96} />
            </TintCard>

            <Card style={{ gap: 4 }}>
              {steps.map((s, i) => {
                const done = i < idx, now = i === idx
                return (
                  <Row key={s.id} Icon={s.Icon} tint={done || now ? 'mint' : 'lilac'} title={s.label}
                    sub={now ? '●' : done ? '✓' : undefined}
                    right={<Button small label={now && s.id !== 'safe' ? t('relief_next') : done ? '✓' : ''} variant={now ? 'primary' : 'ghost'} disabled={!now || s.id === 'safe'}
                      onPress={() => setStage(steps[i + 1]?.id ?? 'safe')} />} />
                )
              })}
            </Card>

            {stage === 'safe' ? (
              <Card bg={C.mint} style={{ alignItems: 'center', gap: 10, paddingVertical: 24 }}>
                <HelpingHands size={110} />
                <Label color={C.mintInk}>{t('ga_safe')} 💚</Label>
                <Small color={C.mintInk}>{t('ga_thanks')}</Small>
                <Button label="OK" variant="white" onPress={() => router.back()} />
              </Card>
            ) : (
              <>
                <Button label={t('call_112')} icon={Phone} variant="dark" onPress={() => call('112')} />
                <Button label={t('gn_report')} icon={Flag} variant="white" onPress={() => setStage('declined')} />
                <Small>{t('ga_tips')}</Small>
              </>
            )}
          </>
        )}
      </ScrollView>
    </Screen>
  )
}
