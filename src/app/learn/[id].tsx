// 23 Article
import { Pressable, ScrollView, Text, View } from 'react-native'
import { router, useLocalSearchParams } from 'expo-router'
import { ChevronLeft, Stethoscope } from 'lucide-react-native'
import { Screen, Body, Button, Card } from '@/components/ui'
import { ARTICLES } from '@/data/articles'
import { useLang } from '@/lib/i18n'
import { C, F } from '@/theme'

export default function ArticleScreen() {
  const { id } = useLocalSearchParams<{ id: string }>()
  const { t } = useLang()
  const a = ARTICLES.find((x) => x.id === id) ?? ARTICLES[0]
  return (
    <Screen>
      <ScrollView contentContainerStyle={{ padding: 20, gap: 14 }}>
        <Pressable onPress={() => router.back()}><ChevronLeft color={C.berry} /></Pressable>
        <Text style={{ fontSize: 48 }}>{a.emoji}</Text>
        <Text style={{ fontFamily: F.display, fontSize: 28, color: C.berry }}>{a.title}</Text>
        <Text style={{ fontFamily: F.semi, color: C.muted }}>{a.minutes} min</Text>
        {a.body.map((p) => <Body key={p}>{p}</Body>)}
        {a.seeDoctor && (
          <Card bg={C.coralSoft} style={{ gap: 6 }}>
            <View style={{ flexDirection: 'row', gap: 8, alignItems: 'center' }}>
              <Stethoscope color={C.coralDark} size={20} />
              <Text style={{ fontFamily: F.bold, color: C.coralDark }}>See a doctor if…</Text>
            </View>
            {a.seeDoctor.map((s) => <Body key={s} style={{ color: C.coralDark }}>• {s}</Body>)}
          </Card>
        )}
        <Button label={t('ask')} variant="soft" onPress={() => router.push('/ask')} />
        <Body style={{ color: C.muted, fontSize: 12 }}>{t('not_medical')}</Body>
      </ScrollView>
    </Screen>
  )
}
