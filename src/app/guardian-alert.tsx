// Guardian alert (dark) → Guardian responding (map header + sheet) — design v3 artboards, 1:1.
// Demo flow today; production wires this to Supabase `alerts` + push (spec 05 / v2 plan C).
import { useEffect, useState } from 'react'
import { Pressable, ScrollView, Text, View } from 'react-native'
import { router } from 'expo-router'
import * as Haptics from 'expo-haptics'
import { Bell, Check, Eye, ShieldAlert, Phone, MessageCircle, PhoneCall } from 'lucide-react-native'
import { Screen, BackButton } from '@/components/ui'
import { MapBlock } from '@/components/illustrations'
import { call } from '@/lib/sos'
import { useLang } from '@/lib/i18n'
import { useBreakpoint } from '@/lib/responsive'
import { C, F } from '@/theme'

type Stage = 'alert' | 'responding' | 'arrived'
const DIST_M = 350, WALK_MIN = 5

export default function GuardianAlert() {
  const { t } = useLang()
  const { width, pad } = useBreakpoint()
  const [stage, setStage] = useState<Stage>('alert')
  const [secs, setSecs] = useState(45)

  useEffect(() => { Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning).catch(() => {}) }, [])
  useEffect(() => {
    if (stage !== 'alert') return
    const id = setInterval(() => setSecs((s) => (s > 0 ? s - 1 : 0)), 1000)
    return () => clearInterval(id)
  }, [stage])

  if (stage === 'alert') {
    return (
      <Screen bg="#1E1433">
        <View style={{ flex: 1, paddingHorizontal: 22, paddingTop: 16, paddingBottom: 24, alignItems: 'center', gap: 16 }}>
          <Text style={{ fontFamily: F.bold, fontSize: 12, letterSpacing: 1.5, color: '#FFB3C3' }}>{t('ga_label')}</Text>
          <View style={{ width: 200, height: 200, alignItems: 'center', justifyContent: 'center', marginTop: 6 }}>
            <View style={{ position: 'absolute', width: 200, height: 200, borderRadius: 100, backgroundColor: 'rgba(255,90,121,0.12)' }} />
            <View style={{ position: 'absolute', width: 140, height: 140, borderRadius: 70, backgroundColor: 'rgba(255,90,121,0.22)' }} />
            <View style={{ width: 76, height: 76, borderRadius: 38, backgroundColor: C.coral, alignItems: 'center', justifyContent: 'center' }}><Bell color="#fff" size={34} /></View>
          </View>
          <Text style={{ fontFamily: F.display, fontSize: 30, lineHeight: 34, color: '#fff', textAlign: 'center' }}>{t('ga_title2')}</Text>
          <Text style={{ fontFamily: F.body, fontSize: 14, color: '#D4CBE4', textAlign: 'center' }}>{t('ga_dist', { m: DIST_M, n: WALK_MIN })}</Text>
          <View style={{ width: '100%', backgroundColor: 'rgba(255,255,255,0.08)', borderRadius: 20, paddingVertical: 14, paddingHorizontal: 16, gap: 9 }}>
            {[{ I: Check, s: t('ga_l1') }, { I: Eye, s: t('ga_l2') }, { I: ShieldAlert, s: t('ga_l3') }].map(({ I, s }, i) => (
              <View key={i} style={{ flexDirection: 'row', gap: 10, alignItems: 'center' }}>
                <I color="#7BE0C3" size={18} /><Text style={{ flex: 1, fontFamily: F.body, fontSize: 13, color: '#fff' }}>{s}</Text>
              </View>
            ))}
          </View>
          <Text style={{ fontFamily: F.body, fontSize: 12, color: '#B9AECD' }}>{t('ga_pass', { s: String(secs).padStart(2, '0') })}</Text>
          <View style={{ marginTop: 'auto', width: '100%', gap: 10 }}>
            <Pressable onPress={() => { setStage('responding'); Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy) }}
              style={{ backgroundColor: C.coral, borderRadius: 30, paddingVertical: 17, alignItems: 'center', shadowColor: C.coral, shadowOpacity: 0.35, shadowRadius: 22, shadowOffset: { width: 0, height: 10 }, elevation: 6 }}>
              <Text style={{ fontFamily: F.bold, fontSize: 17, color: '#fff' }}>{t('ga_can')}</Text>
            </Pressable>
            <Pressable onPress={() => router.back()} style={{ borderWidth: 1.5, borderColor: 'rgba(255,255,255,0.35)', borderRadius: 30, paddingVertical: 15, alignItems: 'center' }}>
              <Text style={{ fontFamily: F.bold, fontSize: 15, color: '#fff' }}>{t('ga_cant')}</Text>
            </Pressable>
          </View>
        </View>
      </Screen>
    )
  }

  const arrived = stage === 'arrived'
  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>
      {/* Map header */}
      <View style={{ height: 330, overflow: 'hidden' }}>
        <MapBlock width={width} height={330} />
        <View style={{ position: 'absolute', left: 97, top: 98, width: 6, height: 140, backgroundColor: C.lilacInk, borderRadius: 3 }} />
        <View style={{ position: 'absolute', left: 97, top: 96, width: 190, height: 6, backgroundColor: C.lilacInk, borderRadius: 3 }} />
        <View style={{ position: 'absolute', left: 84, top: 226, width: 32, height: 32, borderRadius: 16, backgroundColor: C.lilacInk, borderWidth: 4, borderColor: '#fff', alignItems: 'center', justifyContent: 'center' }}>
          <Text style={{ fontFamily: F.bold, fontSize: 9, color: '#fff' }}>{t('you')}</Text>
        </View>
        <View style={{ position: 'absolute', left: 250, top: 40, width: 84, height: 84, borderRadius: 42, backgroundColor: 'rgba(255,90,121,0.2)', borderWidth: 2, borderColor: C.coral, borderStyle: 'dashed' }} />
        <View style={{ position: 'absolute', left: 230, top: 124, backgroundColor: C.berry, borderRadius: 10, paddingHorizontal: 9, paddingVertical: 6 }}>
          <Text style={{ fontFamily: F.bold, fontSize: 11, color: '#fff' }}>{t('gr_meet')}</Text>
        </View>
        <View style={{ position: 'absolute', left: 20, top: 44 }}><BackButton /></View>
      </View>

      {/* Sheet */}
      <ScrollView style={{ flex: 1, marginTop: -26, backgroundColor: C.bg, borderTopLeftRadius: 28, borderTopRightRadius: 28 }} contentContainerStyle={{ padding: pad, paddingTop: 12, gap: 12, paddingBottom: 30 }}>
        <View style={{ alignSelf: 'center', width: 44, height: 5, borderRadius: 3, backgroundColor: '#E3D6DC' }} />
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
          <View style={{ gap: 2 }}>
            <Text style={{ fontFamily: F.display, fontSize: 24, color: C.berry }}>{arrived ? t('gr_arrived') : t('gr_away', { n: 4 })}</Text>
            <Text style={{ fontFamily: F.body, fontSize: 12, color: C.muted }}>{t('gr_sub')}</Text>
          </View>
          <View style={{ backgroundColor: C.mint, borderRadius: 12, paddingHorizontal: 10, paddingVertical: 6 }}>
            <Text style={{ fontFamily: F.bold, fontSize: 11, color: '#0E6A52' }}>{arrived ? t('done_tag') : t('gr_onway')}</Text>
          </View>
        </View>

        <View style={{ flexDirection: 'row', gap: 10 }}>
          <Pressable onPress={() => call('112')} style={{ flex: 1, backgroundColor: C.coral, borderRadius: 18, paddingVertical: 12, alignItems: 'center', gap: 6 }}>
            <PhoneCall color="#fff" size={20} /><Text style={{ fontFamily: F.bold, fontSize: 12, color: '#fff' }}>{t('call_112')}</Text>
          </Pressable>
          <Pressable style={{ flex: 1, backgroundColor: C.white, borderRadius: 18, paddingVertical: 12, alignItems: 'center', gap: 6 }}>
            <Phone color={C.berry} size={20} /><Text style={{ fontFamily: F.bold, fontSize: 12, color: C.berry }}>{t('gr_call_her')}</Text>
          </Pressable>
          <Pressable style={{ flex: 1, backgroundColor: C.white, borderRadius: 18, paddingVertical: 12, alignItems: 'center', gap: 6 }}>
            <MessageCircle color={C.berry} size={20} /><Text style={{ fontFamily: F.bold, fontSize: 12, color: C.berry }}>{t('gr_msg')}</Text>
          </Pressable>
        </View>

        <View style={{ backgroundColor: C.white, borderRadius: 20, paddingVertical: 14, paddingHorizontal: 16, gap: 8 }}>
          <Text style={{ fontFamily: F.bold, fontSize: 14, color: C.berry }}>{t('gr_rules')}</Text>
          <Text style={{ fontFamily: F.body, fontSize: 12, lineHeight: 18, color: '#4A3F5C' }}>{t('gr_rules_b')}</Text>
        </View>
        <Text style={{ fontFamily: F.body, fontSize: 11, color: C.muted }}>{t('gr_masked')}</Text>

        <View style={{ flexDirection: 'row', gap: 10, marginTop: 6 }}>
          <Pressable onPress={() => router.back()} style={{ flex: 1, borderWidth: 1.5, borderColor: '#E3D6DC', backgroundColor: C.white, borderRadius: 28, paddingVertical: 15, alignItems: 'center' }}>
            <Text style={{ fontFamily: F.bold, fontSize: 14, color: C.berry }}>{t('gr_leave')}</Text>
          </Pressable>
          <Pressable onPress={() => { if (arrived) router.back(); else { setStage('arrived'); Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {}) } }}
            style={{ flex: 1.4, backgroundColor: C.berry, borderRadius: 28, paddingVertical: 15, alignItems: 'center' }}>
            <Text style={{ fontFamily: F.bold, fontSize: 14, color: '#fff' }}>{arrived ? 'OK' : t('gr_arrived')}</Text>
          </Pressable>
        </View>
      </ScrollView>
    </View>
  )
}
