// Onboarding — Figma screens 01–12 (compressed to 6 steps for the demo).
import { Stack } from 'expo-router'
import { C } from '@/theme'

export default function OnboardingLayout() {
  return <Stack screenOptions={{ headerShown: false, animation: 'slide_from_right', contentStyle: { backgroundColor: C.bg } }} />
}
