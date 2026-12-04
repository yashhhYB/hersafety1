import { useEffect, useState } from 'react'
import { Redirect, Tabs, type Href } from 'expo-router'
import { House, Droplet, Siren, Users, Shield } from 'lucide-react-native'
import { useShakeToSos } from '@/lib/useShakeToSos'
import { C, F } from '@/theme'
import { useLang } from '@/lib/i18n'
import { getProfile } from '@/lib/storage'
import { getDiscreetPin, isUnlocked } from '@/lib/discreet'

export default function TabLayout() {
  useShakeToSos() // shake hard 3 times anywhere in the app → SOS countdown
  const { t } = useLang()
  const [onboarded, setOnboarded] = useState<boolean | null>(null)
  const [locked, setLocked] = useState<boolean | null>(null)
  useEffect(() => {
    getProfile().then((p) => setOnboarded(!!p?.onboarded))
    getDiscreetPin().then((pin) => setLocked(!!pin && !isUnlocked()))
  }, [])
  if (onboarded === null || locked === null) return null
  if (!onboarded) return <Redirect href={'/onboarding' as Href} />
  if (locked) return <Redirect href={'/calculator' as Href} />
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: C.coral,
        tabBarInactiveTintColor: C.muted,
        tabBarStyle: { backgroundColor: C.white, borderTopColor: C.coralSoft, height: 64, paddingBottom: 8 },
        tabBarLabelStyle: { fontFamily: F.semi, fontSize: 11 },
      }}>
      <Tabs.Screen name="index" options={{ title: t('tab_home'), tabBarIcon: ({ color }) => <House color={color} size={24} strokeWidth={2} /> }} />
      <Tabs.Screen name="care" options={{ title: t('tab_care'), tabBarIcon: ({ color }) => <Droplet color={color} size={24} strokeWidth={2} /> }} />
      <Tabs.Screen name="sos" options={{ title: t('tab_sos'), tabBarIcon: ({ color }) => <Siren color={color} size={26} strokeWidth={2.2} /> }} />
      <Tabs.Screen name="guardians" options={{ title: t('tab_circle'), tabBarIcon: ({ color }) => <Users color={color} size={24} strokeWidth={2} /> }} />
      <Tabs.Screen name="safety" options={{ title: t('tab_safety'), tabBarIcon: ({ color }) => <Shield color={color} size={24} strokeWidth={2} /> }} />
    </Tabs>
  )
}
