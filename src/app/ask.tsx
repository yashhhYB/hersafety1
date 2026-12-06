import { useEffect, useState } from 'react'
import { KeyboardAvoidingView, Platform, ScrollView, Text, TextInput, View, Pressable } from 'react-native'
import { router, useLocalSearchParams } from 'expo-router'
import { todayContext } from '@/lib/todayContext'
import { ChevronLeft } from 'lucide-react-native'
import { Screen, H1, Body, Button, Card } from '@/components/ui'
import { askLive, offlineAnswer, liveAiConfigured, type AiAnswer } from '@/lib/ai'
import { getProfile } from '@/lib/storage'
import { call } from '@/lib/sos'
import { C, F } from '@/theme'
import { useLang } from '@/lib/i18n'
import { LearnBook } from '@/components/illustrations'

const suggestions = ['How can I reduce period cramps?', 'माझी पाळी उशिरा का येते?', 'क्या पीरियड में व्यायाम सुरक्षित है?', 'Someone is following me, what do I do?', 'Someone is blackmailing me with my photos']

export default function Ask() {
  const { t, lang } = useLang()
  const [q, setQ] = useState('')
  const [busy, setBusy] = useState(false)
  const [a, setA] = useState<AiAnswer | null>(null)
  const { today } = useLocalSearchParams<{ today?: string }>()
  const [useToday, setUseToday] = useState(today === '1')

  // Opened from Care → "Ask about today": send the context question straight away.
  useEffect(() => { if (today === '1') send(t('ask_today_q'), true) }, [today])

  async function send(text = q, withToday = useToday) {
    if (!text.trim()) return
    setQ(text)
    // 1) instant answer from the built-in guide (works offline, < 50 ms)
    setA(offlineAnswer(text))
    if (!liveAiConfigured()) return
    // 2) fuller Adaption answer replaces it when it arrives (usually 10–15 s)
    setBusy(true)
    const profile = await getProfile()
    const context = withToday ? await todayContext() : undefined
    const live = await askLive(text, { lifeStage: profile?.lifeStage, lang, context })
    if (live) setA(live)
    setBusy(false)
  }

  return (
    <Screen>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={{ padding: 20, gap: 14 }} keyboardShouldPersistTaps="handled">
          <Pressable onPress={() => router.back()} style={{ flexDirection: 'row', alignItems: 'center' }}><ChevronLeft color={C.berry} /><Text style={{ fontFamily: F.semi, color: C.berry }}>Back</Text></Pressable>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
            <LearnBook size={70} />
            <View style={{ flex: 1 }}>
              <H1>{t('ask')}</H1>
              <Body style={{ color: C.muted }}>Private — not stored. Ask in any language.</Body>
            </View>
          </View>
          <Pressable onPress={() => setUseToday(!useToday)} accessibilityRole="checkbox" accessibilityState={{ checked: useToday }}
            style={{ flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: useToday ? C.lilac : C.white, borderRadius: 16, padding: 12, borderWidth: 1, borderColor: useToday ? C.lilac : C.line }}>
            <View style={{ width: 22, height: 22, borderRadius: 7, borderWidth: 2, borderColor: C.lilacInk, backgroundColor: useToday ? C.lilacInk : 'transparent', alignItems: 'center', justifyContent: 'center' }}>
              {useToday && <Text style={{ color: '#fff', fontFamily: F.bold, fontSize: 13 }}>✓</Text>}
            </View>
            <View style={{ flex: 1 }}>
              <Text style={{ fontFamily: F.bold, color: C.lilacInk }}>{t('ask_today')}</Text>
              <Text style={{ fontFamily: F.body, color: C.lilacInk, fontSize: 12 }}>{t('ask_ctx')}</Text>
            </View>
          </Pressable>
          <Text style={{ fontFamily: F.semi, color: C.berry }}>{t('ai_try')}</Text>

          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
            {suggestions.map((s) => (
              <Pressable key={s} onPress={() => send(s)} style={{ backgroundColor: C.coralSoft, borderRadius: 999, paddingHorizontal: 14, paddingVertical: 8 }}>
                <Text style={{ fontFamily: F.semi, color: C.coralDark }}>{s}</Text>
              </Pressable>
            ))}
          </View>

          <TextInput value={q} onChangeText={setQ} multiline placeholder="Type your question…" placeholderTextColor={C.muted}
            style={{ minHeight: 90, backgroundColor: '#fff', borderRadius: 20, padding: 14, fontFamily: F.body, fontSize: 15, color: C.berry, borderWidth: 1, borderColor: C.coralSoft, textAlignVertical: 'top' }} />
          <Button label={busy ? t('ai_thinking') : t('ai_ask')} disabled={busy} onPress={() => send()} />

          {a && (
            <Card bg={a.urgent ? C.coral : '#fff'} style={{ gap: 10 }}>
              <Body style={{ color: a.urgent ? '#fff' : C.berry }}>{a.answer}</Body>
              {a.seeDoctor && <Text style={{ fontFamily: F.bold, color: a.urgent ? '#fff' : C.coralDark }}>Please see a doctor soon.</Text>}
              {a.urgent && <Button label={t('call_112')} variant="white" onPress={() => call('112')} />}
              <Text style={{ fontFamily: F.body, fontSize: 11, color: a.urgent ? '#fff' : C.muted }}>{a.source === 'live' ? (a.sources ? t('ai_grounded', { n: a.sources }) : t('ai_live')) : t('ai_offline')}</Text>
            </Card>
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </Screen>
  )
}
