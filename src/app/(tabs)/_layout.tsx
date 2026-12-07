import { useEffect, useState } from 'react'
import { Pressable, Text, View, type ColorValue } from 'react-native'
import { Redirect, Tabs, type Href } from 'expo-router'
import { House, Droplet, Users, Shield } from 'lucide-react-native'
import { useSosTriggers } from '@/lib/useSosTriggers'
import { C, F } from '@/theme'
import { useLang } from '@/lib/i18n'
import { getProfile } from '@/lib/storage'
import { getDiscreetPin, isUnlocked } from '@/lib/discreet'

// Design v3: floating white pill tab bar (inset 20, bottom 18, radius 30) with a raised coral SOS disc.
export default function TabLayout() {
  useSosTriggers()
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
        tabBarActiveTintColor: C.coralDark,
        tabBarInactiveTintColor: '#7A6E8C',
        tabBarShowLabel: true,
        tabBarStyle: {
          position: 'absolute', left: 20, right: 20, bottom: 18, height: 68, borderRadius: 30, backgroundColor: C.white, borderTopWidth: 0,
          paddingBottom: 4, paddingTop: 8, shadowColor: '#2D1B4E', shadowOpacity: 0.10, shadowRadius: 24, shadowOffset: { width: 0, height: 8 }, elevation: 8,
        },
        // 68 − 8 − 4 = 56 for the item: 5 + 28 (icon) + 1 + 14 (label) + 5. Any less and the label is cut off at the bottom.
        tabBarItemStyle: { paddingVertical: 0 },
        tabBarLabelStyle: { fontFamily: F.semi, fontSize: 10, lineHeight: 14, marginTop: 1 },
        sceneStyle: { backgroundColor: C.bg },
      }}>
      <Tabs.Screen name="index" options={{ title: t('tab_home'), tabBarIcon: ({ color }) => <House color={String(color)} size={22} /> }} />
      <Tabs.Screen name="care" options={{ title: t('tab_care'), tabBarIcon: ({ color }) => <Droplet color={String(color)} size={22} /> }} />
      <Tabs.Screen
        name="sos"
        options={{
          title: t('tab_sos'),
          tabBarLabel: () => null,
          tabBarButton: (props) => (
            <Pressable onPress={props.onPress} accessibilityRole="button" accessibilityLabel="SOS" style={{ flex: 1, alignItems: 'center', justifyContent: 'flex-start' }}>
              <View style={{ width: 60, height: 60, borderRadius: 30, backgroundColor: C.coral, alignItems: 'center', justifyContent: 'center', marginTop: -24,
                shadowColor: C.coral, shadowOpacity: 0.45, shadowRadius: 18, shadowOffset: { width: 0, height: 8 }, elevation: 10 }}>
                <Text style={{ fontFamily: F.bold, color: C.white, fontSize: 15 }}>SOS</Text>
              </View>
            </Pressable>
          ),
        }}
      />
      <Tabs.Screen name="guardians" options={{ title: t('guardians'), tabBarIcon: ({ color }) => <Users color={String(color)} size={22} /> }} />
      <Tabs.Screen name="safety" options={{ title: t('tab_safety'), tabBarIcon: ({ color }) => <Shield color={String(color)} size={22} /> }} />
    </Tabs>
  )
}
// keep ColorValue import used for typing in future tweaks
export type _TabColor = ColorValue
