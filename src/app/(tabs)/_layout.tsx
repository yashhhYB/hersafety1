import { useEffect, useState } from 'react'
import { Pressable, Text, View, type ColorValue } from 'react-native'
import { Redirect, Tabs, type Href } from 'expo-router'
import { House, Droplet, Users, Shield } from 'lucide-react-native'
import { useSosTriggers } from '@/lib/useSosTriggers'
import { C, F, SHADOW } from '@/theme'
import { useLang } from '@/lib/i18n'
import { getProfile } from '@/lib/storage'
import { getDiscreetPin, isUnlocked } from '@/lib/discreet'

export default function TabLayout() {
  useSosTriggers() // power ×2 / shake → SOS countdown, per the user's settings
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
        tabBarInactiveTintColor: C.muted,
        tabBarStyle: { backgroundColor: C.white, borderTopWidth: 0, height: 72, paddingBottom: 10, paddingTop: 8, ...SHADOW },
        tabBarLabelStyle: { fontFamily: F.semi, fontSize: 11 },
      }}>
      <Tabs.Screen name="index" options={{ title: t('tab_home'), tabBarIcon: ({ color, focused }) => <TabIcon Icon={House} color={color} focused={focused} /> }} />
      <Tabs.Screen name="care" options={{ title: t('tab_care'), tabBarIcon: ({ color, focused }) => <TabIcon Icon={Droplet} color={color} focused={focused} /> }} />
      <Tabs.Screen
        name="sos"
        options={{
          title: t('tab_sos'),
          tabBarLabel: () => null,
          tabBarButton: (props) => (
            <Pressable onPress={props.onPress} accessibilityRole="button" accessibilityLabel="SOS" style={{ flex: 1, alignItems: 'center', justifyContent: 'flex-end' }}>
              <View style={{ width: 62, height: 62, borderRadius: 31, backgroundColor: C.coral, alignItems: 'center', justifyContent: 'center', marginTop: -26, borderWidth: 5, borderColor: C.white, ...SHADOW, shadowOpacity: 0.25, shadowColor: C.coral }}>
                <Text style={{ fontFamily: F.display, color: C.white, fontSize: 15, letterSpacing: 0.5 }}>SOS</Text>
              </View>
            </Pressable>
          ),
        }}
      />
      <Tabs.Screen name="guardians" options={{ title: t('tab_circle'), tabBarIcon: ({ color, focused }) => <TabIcon Icon={Users} color={color} focused={focused} /> }} />
      <Tabs.Screen name="safety" options={{ title: t('tab_safety'), tabBarIcon: ({ color, focused }) => <TabIcon Icon={Shield} color={color} focused={focused} /> }} />
    </Tabs>
  )
}

function TabIcon({ Icon, color, focused }: { Icon: typeof House; color: ColorValue; focused: boolean }) {
  return (
    <View style={{ width: 44, height: 30, borderRadius: 15, alignItems: 'center', justifyContent: 'center', backgroundColor: focused ? C.coralSoft : 'transparent' }}>
      <Icon color={String(color)} size={22} strokeWidth={focused ? 2.4 : 2} />
    </View>
  )
}
