import { useEffect, useState } from 'react'
import { Linking, Pressable, ScrollView, Text, View } from 'react-native'
import { router, type Href } from 'expo-router'
import { PhoneIncoming, Footprints, Navigation, NotebookPen, Phone } from 'lucide-react-native'
import { Screen, H1, Body, Card } from '@/components/ui'
import NearbyMap from '@/components/NearbyMap'
import { findNearby, directionsLink, type Place, type PlaceKind } from '@/lib/nearby'
import { dotColor } from '@/components/NearbyMap'
import type { Key } from '@/lib/i18n'
import { currentPosition, call } from '@/lib/sos'
import helplines from '@/data/helplines.json'
import { C, F } from '@/theme'
import { useLang } from '@/lib/i18n'
import { looksMaternity } from '@/lib/pregnancy'
import { getProfile } from '@/lib/storage'

const PUNE = { lat: 18.5204, lon: 73.8567 }

export default function Safety() {
  const { t } = useLang()
  const [here, setHere] = useState<{ lat: number; lon: number } | null>(null)
  const [places, setPlaces] = useState<Place[]>([])
  const [note, setNote] = useState('')
  const [kind, setKind] = useState<PlaceKind | 'all' | 'maternity'>('all')
  const [expecting, setExpecting] = useState(false)
  const shown = kind === 'all' ? places : kind === 'maternity' ? places.filter((p) => p.kind === 'hospital' && looksMaternity(p.name)) : places.filter((p) => p.kind === kind)

  useEffect(() => {
    getProfile().then((p) => { const e = p?.lifeStage === 'pregnant' || p?.lifeStage === 'postpartum'; setExpecting(e); if (e) setKind('maternity') })
    ;(async () => {
      const p = await currentPosition()
      const pos = p ?? PUNE
      if (!p) setNote('Location is off — showing Pune. Turn on location for real results.')
      setHere(pos)
      try {
        const r = await findNearby(pos.lat, pos.lon)
        setPlaces(r.places)
        if (r.cached) setNote(t('nearby_cached'))
      } catch { setNote('Could not load nearby places. Helplines below still work.') }
    })()
  }, [])

  return (
    <Screen>
      <ScrollView contentContainerStyle={{ padding: 20, gap: 14 }}>
        <H1>{t('tab_safety')}</H1>

        <View style={{ flexDirection: 'row', gap: 12 }}>
          <Tool bg={C.lilac} fg={C.lilacInk} label={t('fake_call')} Icon={PhoneIncoming} onPress={() => router.push('/fake-call')} />
          <Tool bg={C.mint} fg={C.mintInk} label={t('safewalk')} Icon={Footprints} onPress={() => router.push('/safewalk')} />
          <Tool bg={C.butter} fg={C.butterInk} label={t('diary')} Icon={NotebookPen} onPress={() => router.push('/diary' as Href)} />
        </View>

        <Text style={{ fontFamily: F.display, fontSize: 22, color: C.berry, marginTop: 6 }}>{t('nearby_help')}</Text>
        {note ? <Card bg={C.butter}><Body style={{ color: C.butterInk }}>{note}</Body></Card> : null}
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          {([...(expecting ? ['maternity' as const] : []), 'all', 'police', 'hospital', 'pharmacy'] as const).map((k) => (
            <Pressable key={k} onPress={() => setKind(k)} accessibilityRole="radio" accessibilityState={{ selected: kind === k }}
              style={{ flexDirection: 'row', alignItems: 'center', gap: 6, borderRadius: 999, paddingHorizontal: 14, paddingVertical: 8, backgroundColor: kind === k ? C.berry : C.white, borderWidth: 1, borderColor: C.coralSoft }}>
              {k !== 'all' && <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: k === 'maternity' ? C.lilacInk : dotColor[k] }} />}
              <Text style={{ fontFamily: F.semi, color: kind === k ? '#fff' : C.berry }}>{t(k === 'all' ? 'f_all' : k === 'maternity' ? 'f_maternity' : (`k_${k}` as Key))}</Text>
            </Pressable>
          ))}
        </View>
        {here && <NearbyMap here={here} places={shown} />}
        {shown.slice(0, 10).map((p) => (
          <Card key={p.id} style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
            <View style={{ flex: 1, paddingRight: 8 }}>
              <Text style={{ fontFamily: F.bold, color: C.berry }} numberOfLines={1}>{p.name}</Text>
              <Text style={{ fontFamily: F.body, color: C.muted, textTransform: 'capitalize' }}>{p.kind} · {(p.distanceM / 1000).toFixed(1)} km</Text>
            </View>
            {p.phone ? (
              <Pressable onPress={() => call(p.phone!)} accessibilityLabel={`${t('call_btn')} ${p.name}`} style={{ backgroundColor: C.mint, borderRadius: 999, padding: 9, marginRight: 8 }}>
                <Phone color={C.mintInk} size={16} />
              </Pressable>
            ) : null}
            <Pressable onPress={() => Linking.openURL(directionsLink(p.lat, p.lon))} style={{ backgroundColor: C.coral, borderRadius: 999, paddingHorizontal: 14, paddingVertical: 8, flexDirection: 'row', gap: 4, alignItems: 'center' }}>
              <Navigation color="#fff" size={16} /><Text style={{ fontFamily: F.bold, color: '#fff' }}>Go</Text>
            </Pressable>
          </Card>
        ))}

        <Text style={{ fontFamily: F.display, fontSize: 22, color: C.berry, marginTop: 6 }}>Helplines (work offline)</Text>
        {helplines.india.filter((h) => 'number' in h && h.number).map((h) => (
          <Pressable key={h.id} onPress={() => call(h.number!)}>
            <Card style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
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

function Tool({ bg, fg, label, Icon, onPress }: { bg: string; fg: string; label: string; Icon: typeof Footprints; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} style={{ flex: 1, backgroundColor: bg, borderRadius: 20, padding: 16, gap: 8 }}>
      <Icon color={fg} size={26} strokeWidth={2} />
      <Text style={{ fontFamily: F.bold, color: fg }}>{label}</Text>
    </Pressable>
  )
}
