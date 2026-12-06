import { useEffect, useState } from 'react'
import { Text, View } from 'react-native'
import { router, useLocalSearchParams } from 'expo-router'
import { Screen, Button, Body, Tag } from '@/components/ui'
import { weeksFromDueDate } from '@/lib/pregnancy'
import { alertCircle, buildSosMessage, call, currentPosition } from '@/lib/sos'
import { getContacts, getProfile } from '@/lib/storage'
import { useLiveShare } from '@/lib/useLiveShare'
import { C, F } from '@/theme'
import { useLang } from '@/lib/i18n'
import { startAlarm, stopAlarm } from '@/lib/alarm'
import { Volume2, VolumeX } from 'lucide-react-native'
import { Pressable } from 'react-native'

export default function SosActive() {
  const { t, lang } = useLang()
  const { test } = useLocalSearchParams<{ test?: string }>()
  const isTest = test === '1'
  const [alarm, setAlarm] = useState(false)
  const [approx, setApprox] = useState(false)
  useEffect(() => () => stopAlarm(), [])
  const [status, setStatus] = useState('Getting your location…')
  const [live, setLive] = useState(false)
  const share = useLiveShare('sos')

  useEffect(() => {
    (async () => {
      const pos = await currentPosition()
      setApprox(!!pos && !pos.fresh)
      const contacts = await getContacts()
      const started = pos ? await share.start(pos.lat, pos.lon) : null
      setLive(!!started?.live)
      const profile = await getProfile()
      // Pregnant / just-delivered women: responders must know first (ambulance + hospital).
      const pregnant = profile?.lifeStage === 'pregnant' || profile?.lifeStage === 'postpartum'
      const weeks = profile?.lifeStage === 'pregnant' && profile.dueDate ? weeksFromDueDate(profile.dueDate) : null
      const msg = buildSosMessage(pos?.lat ?? null, pos?.lon ?? null, started?.live ? started.link : null, { pregnant, weeks, test: isTest })
      setStatus(contacts.length ? `Opening SMS to ${contacts.length} people in your Safety Circle…` : 'No Safety Circle yet — sharing via WhatsApp.')
      const via = await alertCircle(contacts, msg)
      setStatus(via === 'sms' ? 'Alert sent from your SMS app. Now call 112.' : 'Shared. Now call 112.')
    })()
  }, [])

  return (
    <Screen bg={C.berry}>
      <View style={{ flex: 1, padding: 24, justifyContent: 'center', gap: 16 }}>
        {isTest && <Tag label={t('test_mode_banner')} tint="butter" />}
        <Text style={{ fontFamily: F.display, fontSize: 34, color: '#fff' }}>{t('help_alerted')}</Text>
        <Body style={{ color: '#fff', opacity: 0.85 }}>{status}</Body>
        {live && (
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: 'rgba(255,255,255,0.12)', borderRadius: 999, paddingHorizontal: 14, paddingVertical: 8, alignSelf: 'flex-start' }}>
            <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: C.coral }} />
            <Text style={{ fontFamily: F.semi, color: '#fff' }}>{t('sharing_live')}</Text>
          </View>
        )}
        {approx && <Body style={{ color: '#fff', opacity: 0.7, fontSize: 13 }}>{t('loc_last')}</Body>}
        <Button label={t('call_112')} onPress={() => call('112')} style={{ marginTop: 16 }} />
        <Pressable onPress={() => { if (alarm) { stopAlarm(); setAlarm(false) } else { startAlarm(lang); setAlarm(true) } }}
          accessibilityRole="button" accessibilityLabel={alarm ? t('alarm_off') : t('alarm_on')}
          style={{ flexDirection: 'row', gap: 10, alignItems: 'center', justifyContent: 'center', borderRadius: 999, paddingVertical: 16, backgroundColor: alarm ? C.butter : 'rgba(255,255,255,0.12)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.3)' }}>
          {alarm ? <VolumeX color={C.butterInk} size={22} /> : <Volume2 color="#fff" size={22} />}
          <Text style={{ fontFamily: F.bold, fontSize: 16, color: alarm ? C.butterInk : '#fff' }}>{alarm ? t('alarm_off') : t('alarm_on')}</Text>
        </Pressable>
        {alarm && <Body style={{ color: '#fff', opacity: 0.7, fontSize: 13, textAlign: 'center' }}>{t('alarm_tip')}</Body>}
        <Button label="Women Helpline 181" variant="dark" style={{ borderWidth: 1, borderColor: 'rgba(255,255,255,0.3)' }} onPress={() => call('181')} />
        <Button label={t('im_safe')} variant="white" onPress={async () => { stopAlarm(); await share.stop(); router.replace('/') }} style={{ marginTop: 24 }} />
      </View>
    </Screen>
  )
}
