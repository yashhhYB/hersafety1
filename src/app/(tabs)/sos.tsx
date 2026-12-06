import { useCallback, useEffect, useRef, useState } from 'react'
import { Pressable, ScrollView, Text, View } from 'react-native'
import { router, useFocusEffect, useLocalSearchParams, type Href } from 'expo-router'
import * as Haptics from 'expo-haptics'
import Animated, { useSharedValue, useAnimatedStyle, withRepeat, withTiming, Easing } from 'react-native-reanimated'
import { Power, Smartphone, Vibrate, FlaskConical, ChevronRight } from 'lucide-react-native'
import { Screen, Button, Body, Small, Tag } from '@/components/ui'
import { C, F, T } from '@/theme'
import { useBreakpoint } from '@/lib/responsive'
import { useLang, type Key } from '@/lib/i18n'
import { getTriggerPrefs, DEFAULT_TRIGGERS, type TriggerPrefs } from '@/lib/storage'
import { toSosSource, type SosSource } from '@/lib/powerTrigger'

// Hold the button → 3-2-1 countdown with Cancel → SOS Active.
// Also opened by: power ×2 (native watcher), Quick Settings tile, the watcher notification's SOS
// button, shake, deep link hersafety://sos?auto=1&src=…
// Silent SOS (TriggerPrefs.silent): no haptics and no countdown screen — straight to alerting.
const SOURCE_KEY: Record<SosSource, Key> = {
  button: 'src_button', shake: 'src_shake', power: 'trig_power', tile: 'tile_title', notification: 'src_notification',
  widget: 'src_widget', 'safewalk-timeout': 'src_safewalk', duress: 'src_duress', test: 'trig_test',
}

export default function Sos() {
  const { auto, src, test } = useLocalSearchParams<{ auto?: string; src?: string; test?: string }>()
  const { t } = useLang()
  const [n, setN] = useState<number | null>(null)
  const [prefs, setPrefs] = useState<TriggerPrefs>(DEFAULT_TRIGGERS)
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const isTest = test === '1'
  const source = toSosSource(src, auto === '1' ? 'notification' : 'button')

  useFocusEffect(useCallback(() => { getTriggerPrefs().then(setPrefs) }, []))

  /** Leaves this screen for SOS Active. Clears the trigger params first, so the next tile tap /
   *  power press / practice run is seen as a new one even though the URL is the same. */
  function fire() {
    router.setParams({ auto: undefined, src: undefined, test: undefined })
    router.push((isTest ? '/sos-active?test=1' : '/sos-active') as Href)
  }
  function cancel() {
    setN(null)
    router.setParams({ auto: undefined, src: undefined, test: undefined })
  }
  /** Countdown — or, with Silent SOS on, no countdown at all. Reads the saved setting, not the
   *  possibly-stale state, because a trigger can arrive before this screen has loaded it. */
  async function begin() {
    const p = await getTriggerPrefs().catch(() => prefs)
    setPrefs(p)
    if (p.silent) fire(); else setN(3)
  }

  useEffect(() => { if (auto === '1' && n === null) begin() }, [auto])

  useEffect(() => {
    if (n === null) return
    if (n === 0) { setN(null); fire(); return }
    if (!prefs.silent) Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy).catch(() => {})
    timer.current = setTimeout(() => setN(n - 1), 1000)
    return () => { if (timer.current) clearTimeout(timer.current) }
  }, [n])

  return (
    <Screen bg={C.berry}>
      {n === null ? (
        <ScrollView contentContainerStyle={{ padding: 24, gap: 20, alignItems: 'center', paddingBottom: 120 }}>
          {isTest && <Tag label={t('test_mode_banner')} tint="butter" />}
          <Text style={{ fontFamily: F.display, fontSize: T.h1, color: C.white, textAlign: 'center', marginTop: 8 }}>{t('hold_sos')}</Text>
          <Body style={{ color: C.white, opacity: 0.75, textAlign: 'center', marginTop: -8 }}>{t('sos_sub')}</Body>
          <BigButton onHold={begin} label={t('hold_sos')} />
          <Small color="rgba(255,255,255,0.7)">{t('hold_3')}</Small>

          <View style={{ alignSelf: 'stretch', backgroundColor: 'rgba(255,255,255,0.08)', borderRadius: 24, padding: 6, marginTop: 8 }}>
            <Pressable onPress={() => router.push('/sos-triggers' as Href)} style={{ flexDirection: 'row', alignItems: 'center', padding: 12, gap: 8 }}>
              <Text style={{ fontFamily: F.bold, color: C.white, fontSize: T.body, flex: 1 }}>{t('sos_ways')}</Text>
              <ChevronRight color={C.white} size={18} />
            </Pressable>
            <TriggerRow Icon={Power} label={t('trig_power')} on={prefs.power} onLabel={t('on')} offLabel={t('off')} onPress={() => router.push('/sos-triggers' as Href)} />
            <TriggerRow Icon={Smartphone} label={t('trig_phone')} hint={t('trig_phone_sub')} onPress={() => router.push('/sos-triggers' as Href)} />
            <TriggerRow Icon={Vibrate} label={t('trig_shake')} on={prefs.shake} onLabel={t('on')} offLabel={t('off')} onPress={() => router.push('/sos-triggers' as Href)} />
          </View>

          <Button label={t('trig_test')} icon={FlaskConical} variant="white" style={{ alignSelf: 'stretch', backgroundColor: 'rgba(255,255,255,0.12)', borderColor: 'rgba(255,255,255,0.25)' }}
            onPress={() => router.push('/sos?test=1&auto=1&src=test' as Href)} />
          <Small color="rgba(255,255,255,0.55)" style={{ textAlign: 'center' }}>{t('trig_test_sub')}</Small>
        </ScrollView>
      ) : (
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24, gap: 24 }}>
          {isTest && <Tag label={t('test_mode_banner')} tint="butter" />}
          <Small color="rgba(255,255,255,0.7)">{t(SOURCE_KEY[source])}</Small>
          <Body style={{ color: C.white }}>{t('alerting_in')}</Body>
          <Text style={{ fontFamily: F.display, fontSize: 150, color: C.white, lineHeight: 160 }}>{n}</Text>
          <Button label={t('cancel_ok')} variant="white" style={{ alignSelf: 'stretch', paddingVertical: 20 }} onPress={cancel} />
        </View>
      )}
    </Screen>
  )
}

function BigButton({ onHold, label }: { onHold: () => void; label: string }) {
  const { width } = useBreakpoint()
  const d = Math.min(220, Math.round(width * 0.58))
  const pulse = useSharedValue(0)
  useEffect(() => { pulse.value = withRepeat(withTiming(1, { duration: 1600, easing: Easing.out(Easing.quad) }), -1, false) }, [])
  const r1 = useAnimatedStyle(() => {
    const p = pulse.value
    return { transform: [{ scale: 1 + p * 0.45 }], opacity: 0.45 * (1 - p) }
  })
  const r2 = useAnimatedStyle(() => {
    const p = (pulse.value + 0.5) % 1
    return { transform: [{ scale: 1 + p * 0.45 }], opacity: 0.45 * (1 - p) }
  })
  return (
    <View style={{ width: d + 60, height: d + 60, alignItems: 'center', justifyContent: 'center' }}>
      <Animated.View style={[{ position: 'absolute', width: d, height: d, borderRadius: d / 2, backgroundColor: C.coral }, r1]} />
      <Animated.View style={[{ position: 'absolute', width: d, height: d, borderRadius: d / 2, backgroundColor: C.coral }, r2]} />
      <Pressable
        onLongPress={onHold}
        delayLongPress={1000}
        accessibilityRole="button"
        accessibilityLabel={label}
        style={({ pressed }) => ({
          width: d, height: d, borderRadius: d / 2, backgroundColor: C.coral, alignItems: 'center', justifyContent: 'center',
          borderWidth: 14, borderColor: pressed ? 'rgba(255,255,255,0.55)' : 'rgba(255,255,255,0.18)', transform: [{ scale: pressed ? 0.96 : 1 }],
        })}>
        <Text style={{ fontFamily: F.display, fontSize: Math.round(d * 0.24), color: C.white, letterSpacing: 1 }}>SOS</Text>
      </Pressable>
    </View>
  )
}

function TriggerRow({ Icon, label, hint, on, onLabel, offLabel, onPress }: {
  Icon: typeof Power; label: string; hint?: string; on?: boolean; onLabel?: string; offLabel?: string; onPress: () => void
}) {
  return (
    <Pressable onPress={onPress} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 12, paddingVertical: 10 }}>
      <View style={{ width: 36, height: 36, borderRadius: 12, backgroundColor: 'rgba(255,255,255,0.12)', alignItems: 'center', justifyContent: 'center' }}>
        <Icon color={C.white} size={18} />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={{ fontFamily: F.semi, color: C.white, fontSize: T.body }}>{label}</Text>
        {hint ? <Text style={{ fontFamily: F.body, color: 'rgba(255,255,255,0.6)', fontSize: T.small }}>{hint}</Text> : null}
      </View>
      {on !== undefined ? (
        <View style={{ backgroundColor: on ? C.mint : 'rgba(255,255,255,0.15)', borderRadius: 999, paddingHorizontal: 10, paddingVertical: 4 }}>
          <Text style={{ fontFamily: F.bold, fontSize: T.tiny, color: on ? C.mintInk : C.white }}>{on ? onLabel : offLabel}</Text>
        </View>
      ) : null}
    </Pressable>
  )
}
