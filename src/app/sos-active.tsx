// SOS is on. One calm sentence, Call 112, then who was told and what is still left to do.
// Everything on this screen is driven by the pure session reducer in src/lib/sosState.ts.
import { useEffect, useReducer, useRef, useState } from 'react'
import { Pressable, ScrollView, Text, View } from 'react-native'
import { router, useLocalSearchParams } from 'expo-router'
import { Check, RotateCw, Volume2, VolumeX } from 'lucide-react-native'
import { Screen, Button, Body, Tag, Card, Row, Avatar, Label, Small, Divider } from '@/components/ui'
import { weeksFromDueDate } from '@/lib/pregnancy'
import { buildSosMessage, call, currentPosition, openSmsComposer, shareSosMessage } from '@/lib/sos'
import { sosReducer, initialSos, summary, type Recipient, type RecipientStatus, type SosSession } from '@/lib/sosState'
import { getContacts, getProfile, getTriggerPrefs } from '@/lib/storage'
import { useLiveShare } from '@/lib/useLiveShare'
import { useBreakpoint } from '@/lib/responsive'
import { C, F, R, S, T, type Tint } from '@/theme'
import { useLang, type Key } from '@/lib/i18n'
import { startAlarm, stopAlarm } from '@/lib/alarm'

const STATUS_TINT: Record<RecipientStatus, Tint> = { queued: 'butter', opened: 'sky', sent: 'mint', failed: 'coral' }
const STATUS_KEY: Record<RecipientStatus, Key> = { queued: 'rs_queued', opened: 'rs_opened', sent: 'rs_sent', failed: 'rs_failed' }
const AVATAR_TINTS: Tint[] = ['coral', 'lilac', 'mint', 'butter', 'sky']

/** The one sentence under the title. */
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
  const { small, pad } = useBreakpoint()
  const { test } = useLocalSearchParams<{ test?: string }>()
  const isTest = test === '1'
  const [s, dispatch] = useReducer(sosReducer, undefined, initialSos)
  const [alarm, setAlarm] = useState(false)
  const [silent, setSilent] = useState(false)
  const [busy, setBusy] = useState(false)
  const message = useRef('')
  const share = useLiveShare('sos')
  const sum = summary(s)

  useEffect(() => () => stopAlarm(), [])

  /** Opens the composer (or the share sheet) for these people and records what happened. */
  async function deliver(list: Recipient[]) {
    const ids = list.map((r) => r.id)
    setBusy(true)
    dispatch({ type: 'opened', ids })
    try {
      const numbers = list.filter((r) => r.kind === 'sms').map((r) => r.phone)
      const res = numbers.length ? await openSmsComposer(numbers, message.current) : 'unavailable'
      if (res === 'sent') dispatch({ type: 'sent', ids })
      else if (res === 'failed') dispatch({ type: 'failed', ids })
      // No SMS here (or no circle yet): share instead. We cannot see what happens in the other
      // app, so it stays "opened" until she taps "I sent it".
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
      const recipients = sosReducer(initialSos(), start).recipients // same list the screen's reducer builds
      dispatch(start)
      const pos = await currentPosition()
      const started = pos ? await share.start(pos.lat, pos.lon) : null
      // Pregnant / just-delivered women: responders must know first (ambulance + hospital).
      const pregnant = profile?.lifeStage === 'pregnant' || profile?.lifeStage === 'postpartum'
      const weeks = profile?.lifeStage === 'pregnant' && profile.dueDate ? weeksFromDueDate(profile.dueDate) : null
      message.current = buildSosMessage(pos?.lat ?? null, pos?.lon ?? null, started?.live ? started.link : null, { pregnant, weeks, test: isTest })
      if (!alive) return
      dispatch({ type: 'located', fix: pos ? (pos.fresh ? 'fresh' : 'approx') : 'none', live: !!started?.live })
      await deliver(recipients)
    })()
    return () => { alive = false }
  }, [])

  function resend(r: Recipient) {
    if (busy) return
    dispatch({ type: 'resend', id: r.id })
    deliver([r])
  }

  function call112() {
    // A practice run must never ring the real emergency line.
    if (!isTest) call('112').catch(() => {})
    dispatch({ type: 'called112' })
  }

  async function imSafe() {
    dispatch({ type: 'end' })
    stopAlarm()
    await share.stop()
    router.replace('/')
  }

  const located = s.fix !== null
  // Tamil / Telugu titles are one very long word: step the size down so it never breaks mid-word.
  const title = t('help_alerted')
  const longestWord = Math.max(...title.split(/\s+/).map((w) => w.length))
  const titleSize = longestWord > 14 ? T.h2 : small || longestWord > 9 ? T.h1 : T.hero
  const overlay = { backgroundColor: C.berrySoft } as const // lighter berry on the berry screen — theme tokens only

  return (
    <Screen bg={C.berry}>
      <ScrollView contentContainerStyle={{ padding: pad, paddingTop: S.xl, paddingBottom: 40, gap: S.lg }}>
        {isTest && <Tag label={t('test_mode_banner')} tint="butter" />}
        {silent && <Tag label={t('sx_silent')} tint="lilac" />}
        <Text accessibilityRole="header" maxFontSizeMultiplier={1.25} style={{ fontFamily: F.display, fontSize: titleSize, color: C.white }}>{title}</Text>
        <Body style={{ color: C.white, opacity: 0.9 }}>{t(statusKey(s))}</Body>
        {s.liveLink && (
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: S.sm, borderRadius: R.pill, paddingHorizontal: 14, paddingVertical: S.sm, alignSelf: 'flex-start', ...overlay }}>
            <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: C.coral }} />
            <Text style={{ fontFamily: F.semi, fontSize: T.body, color: C.white, flexShrink: 1 }}>{t('sharing_live')}</Text>
          </View>
        )}
        {s.fix === 'approx' && <Small color={C.white} style={{ opacity: 0.8 }}>{t('loc_last')}</Small>}

        <Button label={t('call_112')} onPress={call112} style={{ paddingVertical: 20 }} />

        {/* Who was told */}
        <Card style={{ gap: S.xs }}>
          <Label>{t('sx_recipients')}</Label>
          {s.recipients.map((r, i) => (
            <View key={r.id}>
              {i > 0 && <Divider />}
              <Row
                left={<Avatar name={r.name || '+'} tint={AVATAR_TINTS[i % AVATAR_TINTS.length]} />}
                title={r.kind === 'share' ? t('sx_share_row') : r.name || r.phone}
                right={<View><Tag label={t(STATUS_KEY[r.status])} tint={STATUS_TINT[r.status]} /></View>}
              />
              {r.status !== 'queued' && (
                <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: S.sm, paddingBottom: S.sm }}>
                  {r.status === 'opened' && (
                    <Button small variant="soft" icon={Check} label={t('sx_mark_sent')} style={{ flexGrow: 1, maxWidth: '100%' }} onPress={() => dispatch({ type: 'sent', ids: [r.id] })} />
                  )}
                  <Button small variant="white" icon={RotateCw} disabled={busy} style={{ flexGrow: 1, maxWidth: '100%', opacity: busy ? 0.5 : 1 }}
                    label={r.kind === 'share' ? t('sx_share_again') : t('sx_resend', { name: r.name || r.phone })} onPress={() => resend(r)} />
                </View>
              )}
            </View>
          ))}
          <Small>{t('sx_note')}</Small>
        </Card>

        {/* What is done, what is left */}
        <Card style={{ gap: S.md }}>
          <Label>{t('sx_check')}</Label>
          <CheckLine done={sum.circleMessaged} label={t('sx_check_circle')} note={t('sx_n_of', { a: sum.sent, b: sum.total })} />
          <CheckLine done={sum.called112} label={t('sx_check_112')} note={isTest && sum.called112 ? t('sx_test_112') : undefined} />
          <CheckLine done={sum.liveShared} label={t('sx_check_live')} note={located && !s.liveLink ? t('sx_live_none') : undefined} />
        </Card>

        {!silent && (
          <>
            <Pressable onPress={() => { if (alarm) { stopAlarm(); setAlarm(false) } else { startAlarm(lang); setAlarm(true) } }}
              accessibilityRole="button" accessibilityLabel={alarm ? t('alarm_off') : t('alarm_on')}
              style={[{ flexDirection: 'row', gap: 10, alignItems: 'center', justifyContent: 'center', borderRadius: R.pill, paddingVertical: S.lg, minHeight: 44 }, overlay, alarm && { backgroundColor: C.butter }]}>
              {alarm ? <VolumeX color={C.butterInk} size={22} /> : <Volume2 color={C.white} size={22} />}
              <Text style={{ fontFamily: F.bold, fontSize: 16, color: alarm ? C.butterInk : C.white }}>{alarm ? t('alarm_off') : t('alarm_on')}</Text>
            </Pressable>
            {alarm && <Small color={C.white} style={{ opacity: 0.8, textAlign: 'center' }}>{t('alarm_tip')}</Small>}
          </>
        )}
        {!isTest && <Button label={t('call_181')} variant="dark" style={overlay} onPress={() => { call('181').catch(() => {}) }} />}
        <Button label={t('im_safe')} variant="white" onPress={imSafe} style={{ marginTop: S.sm }} />
      </ScrollView>
    </Screen>
  )
}

function CheckLine({ done, label, note }: { done: boolean; label: string; note?: string }) {
  return (
    <View accessible accessibilityRole="checkbox" accessibilityState={{ checked: done }} accessibilityLabel={note ? `${label}, ${note}` : label}
      style={{ flexDirection: 'row', alignItems: 'center', gap: S.md }}>
      <View style={{ width: 28, height: 28, borderRadius: 14, backgroundColor: done ? C.mint : C.line, alignItems: 'center', justifyContent: 'center' }}>
        {done ? <Check color={C.mintInk} size={18} /> : null}
      </View>
      <View style={{ flex: 1 }}>
        <Label>{label}</Label>
        {note ? <Small>{note}</Small> : null}
      </View>
    </View>
  )
}
