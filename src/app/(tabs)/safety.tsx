// Safety hub — design v3: title + "Circle: N people · 12 guardians nearby", coral SOS card with white disc,
// 2×3 white tiles (SafeWalk, Fake call, Nearby help, Guardians, Share live, Report anonymously), helplines.
import { useCallback, useState } from 'react'
import { Pressable, ScrollView, Text, View } from 'react-native'
import { router, useFocusEffect, type Href } from 'expo-router'
import { Footprints, PhoneIncoming, MapPin, Users, Radio, Flag } from 'lucide-react-native'
import { Screen, Tile, Card, TAB_CLEARANCE } from '@/components/ui'
import { getContacts } from '@/lib/storage'
import { call } from '@/lib/sos'
import helplines from '@/data/helplines.json'
import { useLang } from '@/lib/i18n'
import { useBreakpoint } from '@/lib/responsive'
import { C, F } from '@/theme'

export default function Safety() {
  const { t } = useLang()
  const { pad } = useBreakpoint()
  const [n, setN] = useState(0)
  useFocusEffect(useCallback(() => { getContacts().then((c) => setN(c.length)) }, []))

  return (
    <Screen>
      <ScrollView contentContainerStyle={{ paddingHorizontal: pad, paddingTop: 8, gap: 16, paddingBottom: TAB_CLEARANCE }}>
        <View style={{ gap: 4 }}>
          <Text style={{ fontFamily: F.display, fontSize: 30, color: C.berry }}>{t('tab_safety')}</Text>
          <Text style={{ fontFamily: F.semi, fontSize: 13, color: C.muted }}>{t('safety_sub', { n, g: 12 })}</Text>
        </View>

        {/* SOS card */}
        <Pressable onPress={() => router.navigate('/sos')} accessibilityRole="button" accessibilityLabel="SOS"
          style={({ pressed }) => ({ backgroundColor: C.coral, borderRadius: 30, padding: 20, flexDirection: 'row', alignItems: 'center', gap: 18, opacity: pressed ? 0.92 : 1 })}>
          <View style={{ width: 108, height: 108, borderRadius: 54, backgroundColor: 'rgba(255,255,255,0.22)', alignItems: 'center', justifyContent: 'center' }}>
            <View style={{ width: 80, height: 80, borderRadius: 40, backgroundColor: C.white, alignItems: 'center', justifyContent: 'center' }}>
              <Text style={{ fontFamily: F.display, fontSize: 24, color: '#D8254F' }}>SOS</Text>
            </View>
          </View>
          <View style={{ flex: 1, gap: 6 }}>
            <Text style={{ fontFamily: F.bold, fontSize: 17, color: C.white }}>{t('sos_card_t')}</Text>
            <Text style={{ fontFamily: F.body, fontSize: 12, lineHeight: 17, color: C.white }}>{t('sos_card_b')}</Text>
          </View>
        </Pressable>

        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>
          <Tile Icon={Footprints} tint="mint" title={t('safewalk')} sub={t('safewalk_b')} onPress={() => router.push('/safewalk')} />
          <Tile Icon={PhoneIncoming} tint="lilac" title={t('fake_call')} sub={t('fake_b')} onPress={() => router.push('/fake-call')} />
          <Tile Icon={MapPin} tint="butter" title={t('nearby_help')} sub={t('nearby_b')} onPress={() => router.push('/nearby' as Href)} />
          <Tile Icon={Users} tint="coral" title={t('guardians')} sub={t('guardians_b')} onPress={() => router.navigate('/guardians')} />
          <Tile Icon={Radio} tint="lilac" title={t('share_live')} sub={t('share_b')} onPress={() => router.push('/safewalk')} />
          <Tile Icon={Flag} tint="mint" title={t('report_t')} sub={t('report_b')} onPress={() => router.push('/diary' as Href)} />
        </View>

        <Text style={{ fontFamily: F.bold, fontSize: 15, color: C.berry }}>Helplines (work offline)</Text>
        {helplines.india.filter((h) => 'number' in h && h.number).map((h) => (
          <Pressable key={h.id} onPress={() => call(h.number!)}>
            <Card style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 12 }}>
              <View style={{ flex: 1 }}>
                <Text style={{ fontFamily: F.bold, color: C.berry }}>{h.name}</Text>
                {'note' in h && h.note ? <Text style={{ fontFamily: F.body, color: C.muted, fontSize: 12 }}>{h.note}</Text> : null}
              </View>
              <Text style={{ fontFamily: F.display, fontSize: 20, color: C.coral }}>{h.number}</Text>
            </Card>
          </Pressable>
        ))}
      </ScrollView>
    </Screen>
  )
}
