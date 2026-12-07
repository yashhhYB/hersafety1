// SOS Active — design v3 look (crimson, "SOS ACTIVE · mm:ss", rings + bell, status rows, white "Call 112 now")
// on top of the delivery state machine in src/lib/sosState.ts (recipients: queued → opened → sent | failed, checklist).
import { useEffect, useReducer, useRef, useState } from 'react'
import { Pressable, ScrollView, Text, View } from 'react-native'
import { router, useLocalSearchParams } from 'expo-router'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { Bell, Check, RotateCw, Volume2, VolumeX, Radio, PhoneCall } from 'lucide-react-native'
import { Screen, Tag } from '@/components/ui'
import { weeksFromDueDate } from '@/lib/pregnancy'
import { buildSosMessage, call, currentPosition, openSmsComposer, shareSosMessage } from '@/lib/sos'
import { sosReducer, initialSos, summary, type Recipient, type RecipientStatus, type SosSession } from '@/lib/sosState'
import { getContacts, getProfile, getTriggerPrefs } from '@/lib/storage'
import { useLiveShare } from '@/lib/useLiveShare'
import { useBreakpoint } from '@/lib/responsive'
import { startAlarm, stopAlarm } from '@/lib/alarm'
import { useLang, type Key } from '@/lib/i18n'
import { C, F } from '@/theme'

const BG = '#C81E45'
const AV = ['#FFD66B', '#B8A4FF', '#7BE0C3', '#FFC2CE', '#FFE7A3']
const STATUS_KEY: Record<RecipientStatus, Key> = { queued: 'rs_queued', opened: 'rs_opened', sent: 'rs_sent', failed: 'rs_failed' }
const PILL_SLOP = { top: 4, bottom: 4, left: 2, right: 2 }
const STATUS_BG: Record<RecipientStatus, string> = { queued: 'rgba(255,255,255,0.18)', opened: '#FFD66B', sent: '#7BE0C3', failed: '#fff' }

function statusKey(s: SosSession): Key {
  switch (s.phase) {
    case 'idle': case 'locating': return 'sx_locating'
    case 'alerting': return s.recipients.some((r) => r.kind === 'share') ? 'sx_alerting_share' : 'sx_alerting'
    case 'partial': return 'sx_partial'
    case 'failed': return 'sx_failed'
    default: return s.test ? 'practice_done' : s.called112 ? 'sx_delivered_done' : 'sx_delivered'
  }
}

export default function SosActive() {
  const { t, lang } = useLang()
  const { pad } = useBreakpoint()
  const insets = useSafeAreaInsets()
  const { test } = useLocalSearchParams<{ test?: string }>()
  const isTest = test === '1'
  const [s, dispatch] = useReducer(sosReducer, undefined, initialSos)
  const [alarm, setAlarm] = useState(false)
  const [silent, setSilent] = useState(false)
  const [busy, setBusy] = useState(false)
  const [secs, setSecs] = useState(0)
  const message = useRef('')
  const share = useLiveShare('sos')
  const sum = summary(s)

  useEffect(() => () => stopAlarm(), [])
  useEffect(() => { const id = setInterval(() => setSecs((x) => x + 1), 1000); return () => clearInterval(id) }, [])

  async function deliver(list: Recipient[]) {
    const ids = list.map((r) => r.id)
    setBusy(true)
    dispatch({ type: 'opened', ids })
    try {
      const numbers = list.filter((r) => r.kind === 'sms').map((r) => r.phone)
      const res = numbers.length ? await openSmsComposer(numbers, message.current) : 'unavailable'
      if (res === 'sent') dispatch({ type: 'sent', ids })
      else if (res === 'failed') dispatch({ type: 'failed', ids })
      else if (!(await shareSosMessage(message.current))) dispatch({ type: 'failed', ids })
    } finally { setBusy(false) }
  }

  useEffect(() => {
    let alive = true
    ;(async () => {
      const [contacts, prefs, profile] = await Promise.all([getContacts(), getTriggerPrefs(), getProfile()])
      if (!alive) return
      setSilent(prefs.silent)
      const start = { type: 'start', contacts, test: isTest } as const
      const recipients = sosReducer(initialSos(), start).recipients
      dispatch(start)
      const pos = await currentPosition()
      const started = pos ? await share.start(pos.lat, pos.lon) : null
      const pregnant = profile?.lifeStage === 'pregnant' || profile?.lifeStage === 'postpartum'
      const weeks = profile?.lifeStage === 'pregnant' && profile.dueDate ? weeksFromDueDate(profile.dueDate) : null
      message.current = buildSosMessage(pos?.lat ?? null, pos?.lon ?? null, started?.live ? started.link : null, { pregnant, weeks, test: isTest })
      if (!alive) return
      dispatch({ type: 'located', fix: pos ? (pos.fresh ? 'fresh' : 'approx') : 'none', live: !!started?.live })
      await deliver(recipients)
    })()
    return () => { alive = false }
  }, [])

  function resend(r: Recipient) { if (busy) return; dispatch({ type: 'resend', id: r.id }); deliver([r]) }
  function call112() { if (!isTest) call('112').catch(() => {}); dispatch({ type: 'called112' }) }
  async function imSafe() { dispatch({ type: 'end' }); stopAlarm(); await share.stop(); router.replace('/') }

  const mm = `${String(Math.floor(secs / 60)).padStart(2, '0')}:${String(secs % 60).padStart(2, '0')}`
  const located = s.fix !== null

  return (
    <Screen bg={BG}>
      <ScrollView contentContainerStyle={{ paddingHorizontal: pad + 2, paddingTop: 8, paddingBottom: 16, alignItems: 'center', gap: 14, flexGrow: 1 }}>
        <Text style={{ fontFamily: F.bold, fontSize: 12, letterSpacing: 1.5, color: '#FFD0DA' }}>{t('sos_active_label')} · {mm}</Text>
        <View style={{ flexDirection: 'row', gap: 8 }}>
          {isTest && <Tag label={t('test_mode_banner')} tint="butter" />}
          {silent && <Tag label={t('sx_silent')} tint="lilac" />}
        </View>
        <View style={{ width: 160, height: 160, alignItems: 'center', justifyContent: 'center' }}>
          <View style={{ position: 'absolute', width: 160, height: 160, borderRadius: 80, backgroundColor: 'rgba(255,255,255,0.12)' }} />
          <View style={{ position: 'absolute', width: 112, height: 112, borderRadius: 56, backgroundColor: 'rgba(255,255,255,0.2)' }} />
          <View style={{ width: 64, height: 64, borderRadius: 32, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center' }}><Bell color={BG} size={30} /></View>
        </View>
        <Text accessibilityRole="header" maxFontSizeMultiplier={1.2} style={{ fontFamily: F.display, fontSize: 28, lineHeight: 32, color: '#fff', textAlign: 'center' }}>{t('help_alerted')}</Text>
        <Text style={{ fontFamily: F.body, fontSize: 13, lineHeight: 18, color: '#FFE3E8', textAlign: 'center' }}>{t(statusKey(s))}</Text>

        {/* Recipients + live row */}
        <View style={{ width: '100%', backgroundColor: 'rgba(255,255,255,0.14)', borderRadius: 22, paddingVertical: 14, paddingHorizontal: 16, gap: 10 }}>
          {s.recipients.map((r, i) => (
            <View key={r.id} style={{ gap: 6 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                <View style={{ width: 30, height: 30, borderRadius: 15, backgroundColor: AV[i % AV.length], alignItems: 'center', justifyContent: 'center' }}>
                  <Text style={{ fontFamily: F.bold, fontSize: 11, color: C.berry }}>{(r.name || '+').slice(0, 1).toUpperCase()}</Text>
                </View>
                <Text style={{ flex: 1, fontFamily: F.semi, fontSize: 13, color: '#fff' }} numberOfLines={1}>{r.kind === 'share' ? t('sx_share_row') : r.name || r.phone}</Text>
                <View style={{ backgroundColor: STATUS_BG[r.status], borderRadius: 10, paddingHorizontal: 8, paddingVertical: 4 }}>
                  <Text style={{ fontFamily: F.bold, fontSize: 10, color: r.status === 'queued' ? '#fff' : C.berry }}>{t(STATUS_KEY[r.status]).toUpperCase()}</Text>
                </View>
              </View>
              {r.status !== 'queued' && (
                <View style={{ flexDirection: 'row', gap: 8, paddingLeft: 40, flexWrap: 'wrap', paddingVertical: 2 }}>
                  {r.status === 'opened' && (
                    <Pressable onPress={() => dispatch({ type: 'sent', ids: [r.id] })} hitSlop={PILL_SLOP} accessibilityRole="button" style={{ flexDirection: 'row', gap: 4, alignItems: 'center', backgroundColor: '#fff', borderRadius: 14, paddingHorizontal: 12, minHeight: 36 }}>
                      <Check color={BG} size={14} /><Text style={{ fontFamily: F.bold, fontSize: 12, color: BG }}>{t('sx_mark_sent')}</Text>
                    </Pressable>
                  )}
                  <Pressable disabled={busy} onPress={() => resend(r)} hitSlop={PILL_SLOP} accessibilityRole="button" style={{ flexDirection: 'row', gap: 4, alignItems: 'center', backgroundColor: 'rgba(255,255,255,0.18)', borderRadius: 14, paddingHorizontal: 12, minHeight: 36, opacity: busy ? 0.5 : 1 }}>
                    <RotateCw color="#fff" size={14} /><Text style={{ fontFamily: F.bold, fontSize: 12, color: '#fff' }}>{r.kind === 'share' ? t('sx_share_again') : t('sx_resend', { name: (r.name || r.phone).split(' ')[0] })}</Text>
                  </Pressable>
                </View>
              )}
            </View>
          ))}
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
            <View style={{ width: 30, height: 30, borderRadius: 15, backgroundColor: '#7BE0C3', alignItems: 'center', justifyContent: 'center' }}><Radio color={C.berry} size={16} /></View>
            <Text style={{ flex: 1, fontFamily: F.semi, fontSize: 13, color: '#fff' }}>{s.liveLink ? t('sharing_live') : located ? t('sx_live_none') : t('sos_live_note')}</Text>
            {s.liveLink && <Check color="#7BE0C3" size={18} />}
          </View>
          {s.fix === 'approx' && <Text style={{ fontFamily: F.body, fontSize: 12, color: '#FFE3E8' }}>{t('loc_last')}</Text>}
          <Text style={{ fontFamily: F.body, fontSize: 11, color: '#FFD0DA' }}>{t('sx_note')}</Text>
        </View>

        {/* Checklist */}
        <View style={{ width: '100%', flexDirection: 'row', gap: 8 }}>
          {[{ d: sum.circleMessaged, l: t('sx_check_circle'), n: t('sx_n_of', { a: sum.sent, b: sum.total }) }, { d: sum.called112, l: t('sx_check_112'), n: isTest && sum.called112 ? t('sx_test_112') : '' }, { d: sum.liveShared, l: t('sx_check_live'), n: '' }].map((c, i) => (
            <View key={i} accessible accessibilityRole="checkbox" accessibilityState={{ checked: c.d }} style={{ flex: 1, backgroundColor: c.d ? '#fff' : 'rgba(255,255,255,0.14)', borderRadius: 16, padding: 10, gap: 4, alignItems: 'center' }}>
              <View style={{ width: 24, height: 24, borderRadius: 12, backgroundColor: c.d ? '#7BE0C3' : 'rgba(255,255,255,0.25)', alignItems: 'center', justifyContent: 'center' }}>{c.d ? <Check color={C.berry} size={14} /> : null}</View>
              <Text numberOfLines={2} style={{ fontFamily: F.bold, fontSize: 11, color: c.d ? C.berry : '#fff', textAlign: 'center' }}>{c.l}</Text>
              {c.n ? <Text numberOfLines={2} style={{ fontFamily: F.body, fontSize: 10, color: c.d ? C.muted : '#FFE3E8', textAlign: 'center' }}>{c.n}</Text> : null}
            </View>
          ))}
        </View>

        {!silent && (
          <Pressable onPress={() => { if (alarm) { stopAlarm(); setAlarm(false) } else { startAlarm(lang); setAlarm(true) } }} accessibilityRole="button" accessibilityLabel={alarm ? t('alarm_off') : t('alarm_on')}
            style={{ width: '100%', flexDirection: 'row', gap: 10, alignItems: 'center', justifyContent: 'center', borderRadius: 30, paddingVertical: 14, backgroundColor: alarm ? '#FFD66B' : 'rgba(255,255,255,0.14)' }}>
            {alarm ? <VolumeX color={C.berry} size={20} /> : <Volume2 color="#fff" size={20} />}
            <Text style={{ fontFamily: F.bold, fontSize: 15, color: alarm ? C.berry : '#fff' }}>{alarm ? t('alarm_off') : t('alarm_on')}</Text>
          </Pressable>
        )}
      </ScrollView>

      {/* Pinned, never scrolled away: 112 stays one tap from anywhere on this screen. */}
      <View style={{ paddingHorizontal: pad + 2, paddingTop: 10, paddingBottom: Math.max(insets.bottom, 8) + 8, gap: 10, backgroundColor: BG, borderTopWidth: 1, borderTopColor: 'rgba(255,255,255,0.16)' }}>
        <Pressable onPress={call112} accessibilityRole="button" style={{ backgroundColor: '#fff', borderRadius: 30, paddingVertical: 17, alignItems: 'center', flexDirection: 'row', justifyContent: 'center', gap: 8 }}>
          <PhoneCall color={BG} size={20} /><Text style={{ fontFamily: F.bold, fontSize: 17, color: BG }}>{t('call_112_now')}</Text>
        </Pressable>
        <View style={{ flexDirection: 'row', gap: 10 }}>
          {!isTest && (
            <Pressable onPress={() => { call('181').catch(() => {}) }} accessibilityRole="button" accessibilityLabel={t('a11y_call', { name: '181' })} style={{ flex: 1, borderWidth: 1.5, borderColor: 'rgba(255,255,255,0.4)', borderRadius: 30, paddingVertical: 14, alignItems: 'center' }}>
              <Text style={{ fontFamily: F.bold, fontSize: 14, color: '#fff' }}>181</Text>
            </Pressable>
          )}
          <Pressable onPress={imSafe} accessibilityRole="button" style={{ flex: 2, borderWidth: 1.5, borderColor: 'rgba(255,255,255,0.4)', borderRadius: 30, paddingVertical: 14, alignItems: 'center' }}>
            <Text style={{ fontFamily: F.bold, fontSize: 14, color: '#fff' }}>{t('im_safe')}</Text>
          </Pressable>
        </View>
      </View>
    </Screen>
  )
}
