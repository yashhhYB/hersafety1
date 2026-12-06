// 11 Permissions + 12 Privacy Promise
import { Text, View } from 'react-native'
import { router } from 'expo-router'
import AsyncStorage from '@react-native-async-storage/async-storage'
import * as Location from 'expo-location'
import { ShieldCheck, Lock, BotOff, MapPin } from 'lucide-react-native'
import { Step } from '@/components/onboarding'
import { useLang } from '@/lib/i18n'
import { saveProfile, type LifeStage } from '@/lib/storage'
import { C, F } from '@/theme'

export default function Privacy() {
  const { t } = useLang()
  const rows = [
    { Icon: Lock, text: t('pv1') },
    { Icon: ShieldCheck, text: t('pv2') },
    { Icon: BotOff, text: t('pv3') },
    { Icon: MapPin, text: t('pv4') },
  ]
  async function finish() {
    const stage = ((await AsyncStorage.getItem('hs.draftStage')) as LifeStage | null) ?? 'young'
    await saveProfile({ onboarded: true, lifeStage: stage })
    await Location.requestForegroundPermissionsAsync().catch(() => null) // explained above; she can say no
    router.replace('/')
  }
  return (
    <Step step={6} title={t('ob_privacy')} cta={t('agree')} onNext={finish}>
      {rows.map(({ Icon, text }) => (
        <View key={text} style={{ flexDirection: 'row', gap: 12, alignItems: 'center', backgroundColor: C.white, borderRadius: 18, padding: 16 }}>
          <View style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: C.mint, alignItems: 'center', justifyContent: 'center' }}>
            <Icon color={C.mintInk} size={22} />
          </View>
          <Text style={{ fontFamily: F.semi, color: C.berry, flex: 1, lineHeight: 20 }}>{text}</Text>
        </View>
      ))}
    </Step>
  )
}
