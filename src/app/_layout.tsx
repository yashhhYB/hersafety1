import { Stack, router, type Href } from 'expo-router'
import { AppState } from 'react-native'
import { getDiscreetPin, setUnlocked } from '@/lib/discreet'
import * as SplashScreen from 'expo-splash-screen'
import { useEffect, useState } from 'react'
import { StatusBar } from 'expo-status-bar'
import { useFonts, BricolageGrotesque_800ExtraBold } from '@expo-google-fonts/bricolage-grotesque'
import { PlusJakartaSans_400Regular, PlusJakartaSans_600SemiBold, PlusJakartaSans_700Bold } from '@expo-google-fonts/plus-jakarta-sans'
import { C } from '@/theme'
import { loadLang } from '@/lib/i18n'

SplashScreen.preventAutoHideAsync()

export default function RootLayout() {
  const [loaded] = useFonts({ BricolageGrotesque_800ExtraBold, PlusJakartaSans_400Regular, PlusJakartaSans_600SemiBold, PlusJakartaSans_700Bold })
  const [langReady, setLangReady] = useState(false)
  useEffect(() => { loadLang().finally(() => setLangReady(true)) }, [])
  // Discreet mode: lock again if the app was in the background for 2+ minutes
  // (short trips to the SMS/phone app during SOS don't lock her out).
  useEffect(() => {
    let leftAt = 0
    const sub = AppState.addEventListener('change', async (s) => {
      if (s === 'background') leftAt = Date.now()
      if (s === 'active' && leftAt && Date.now() - leftAt > 120_000 && (await getDiscreetPin())) {
        setUnlocked(false)
        router.replace('/calculator' as Href)
      }
    })
    return () => sub.remove()
  }, [])
  // Tapping a SafeWalk notification opens the right screen (check-in or SOS).
  useEffect(() => {
    let remove: (() => void) | undefined
    import('expo-notifications').then((N) => {
      const s = N.addNotificationResponseReceivedListener((r) => {
        const url = r.notification.request.content.data?.url
        if (typeof url === 'string' && url.startsWith('/')) router.push(url as Href)
      })
      remove = () => s.remove()
    }).catch(() => {})
    return () => remove?.()
  }, [])
  useEffect(() => { if (loaded && langReady) SplashScreen.hideAsync() }, [loaded, langReady])
  if (!loaded || !langReady) return null
  return (
    <>
      <StatusBar style="dark" />
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: C.bg } }}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="sos-active" options={{ animation: 'fade', gestureEnabled: false }} />
        <Stack.Screen name="fake-call" options={{ animation: 'fade', presentation: 'fullScreenModal' }} />
        <Stack.Screen name="ask" options={{ animation: 'slide_from_right' }} />
        <Stack.Screen name="safewalk" options={{ animation: 'slide_from_right', gestureEnabled: false }} />
        <Stack.Screen name="onboarding" options={{ animation: 'fade' }} />
        <Stack.Screen name="log" options={{ presentation: 'modal', animation: 'slide_from_bottom' }} />
        <Stack.Screen name="learn/[id]" options={{ animation: 'slide_from_right' }} />
        <Stack.Screen name="settings" options={{ animation: 'slide_from_right' }} />
        <Stack.Screen name="calculator" options={{ animation: 'none', gestureEnabled: false }} />
        <Stack.Screen name="diary" options={{ animation: 'slide_from_right' }} />
        <Stack.Screen name="sos-triggers" options={{ animation: 'slide_from_right' }} />
        <Stack.Screen name="expecting" options={{ animation: 'slide_from_right' }} />
        <Stack.Screen name="relief" options={{ animation: 'slide_from_right' }} />
        <Stack.Screen name="guardian-alert" options={{ animation: 'slide_from_bottom' }} />
        <Stack.Screen name="nearby" options={{ animation: 'slide_from_right' }} />
        <Stack.Screen name="care-topic" options={{ animation: 'slide_from_right' }} />
        <Stack.Screen name="become-guardian" options={{ animation: 'slide_from_right' }} />
      </Stack>
    </>
  )
}
