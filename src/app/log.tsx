// 15 Log Today (bottom sheet style)
import { useEffect, useState } from 'react'
import { Pressable, ScrollView, Text, View } from 'react-native'
import { router } from 'expo-router'
import * as Haptics from 'expo-haptics'
import { X } from 'lucide-react-native'
import { Screen, Button } from '@/components/ui'
import { useLang, type Key } from '@/lib/i18n'
import { getLogs, saveLog, type DayLog, type Flow, type Mood } from '@/lib/logs'
import { C, F } from '@/theme'

const today = () => new Date().toISOString().slice(0, 10)
const flows: { v: Flow; k: Key; e: string }[] = [{ v: 'none', k: 'f_none', e: '○' }, { v: 'light', k: 'f_light', e: '💧' }, { v: 'medium', k: 'f_medium', e: '💧💧' }, { v: 'heavy', k: 'f_heavy', e: '💧💧💧' }]
const cramps: { v: 0 | 1 | 2 | 3; k: Key; e: string }[] = [{ v: 0, k: 'c0', e: '😌' }, { v: 1, k: 'c1', e: '🙂' }, { v: 2, k: 'c2', e: '😣' }, { v: 3, k: 'c3', e: '😖' }]
const moods: { v: Mood; k: Key; e: string }[] = [{ v: 'happy', k: 'm_happy', e: '😊' }, { v: 'calm', k: 'm_calm', e: '😌' }, { v: 'sad', k: 'm_sad', e: '😢' }, { v: 'irritable', k: 'm_irritable', e: '😤' }, { v: 'anxious', k: 'm_anxious', e: '😟' }]

const SYMPTOMS: { v: string; k: Key; e: string }[] = [
  { v: 'bloating', k: 'sy_bloating', e: '🎈' }, { v: 'headache', k: 'sy_headache', e: '🤕' }, { v: 'tired', k: 'sy_tired', e: '🥱' }, { v: 'backache', k: 'sy_backache', e: '🧘' },
  { v: 'sleep', k: 'sy_sleep', e: '🌙' }, { v: 'acne', k: 'sy_acne', e: '✨' }, { v: 'cravings', k: 'sy_cravings', e: '🍫' },
]

export default function LogToday() {
  const { t } = useLang()
  const [log, setLog] = useState<DayLog>({ flow: 'none', cramps: 0, symptoms: [] })
  const [saved, setSaved] = useState(false)
  useEffect(() => { getLogs().then((l) => { if (l[today()]) setLog(l[today()]) }) }, [])

  async function save() {
    await saveLog(today(), log)
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)
    setSaved(true)
    setTimeout(() => router.back(), 600)
  }

  return (
    <Screen>
      <ScrollView contentContainerStyle={{ padding: 20, gap: 18 }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
          <Text style={{ fontFamily: F.display, fontSize: 28, color: C.berry }}>{t('log_today')}</Text>
          <Pressable onPress={() => router.back()} accessibilityLabel="Close"><X color={C.berry} /></Pressable>
        </View>
        <Row title={t('flow')}>{flows.map((f) => <Pill key={f.v} on={log.flow === f.v} emoji={f.e} label={t(f.k)} onPress={() => setLog({ ...log, flow: f.v })} />)}</Row>
        <Row title={t('cramps')}>{cramps.map((c) => <Pill key={c.v} on={log.cramps === c.v} emoji={c.e} label={t(c.k)} onPress={() => setLog({ ...log, cramps: c.v })} />)}</Row>
        <Row title={t('mood')}>{moods.map((m) => <Pill key={m.v} on={log.mood === m.v} emoji={m.e} label={t(m.k)} onPress={() => setLog({ ...log, mood: m.v })} />)}</Row>
        <Row title={t('symptoms')}>{SYMPTOMS.map((s) => <Pill key={s.v} on={log.symptoms.includes(s.v)} emoji={s.e} label={t(s.k)} onPress={() => setLog({ ...log, symptoms: log.symptoms.includes(s.v) ? log.symptoms.filter((x) => x !== s.v) : [...log.symptoms, s.v] })} />)}</Row>
        <Button label={saved ? t('saved') : t('save')} onPress={save} />
      </ScrollView>
    </Screen>
  )
}

function Row({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <View style={{ gap: 10 }}>
      <Text style={{ fontFamily: F.bold, fontSize: 16, color: C.berry }}>{title}</Text>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>{children}</View>
    </View>
  )
}

function Pill({ on, emoji, label, onPress }: { on: boolean; emoji: string; label: string; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} accessibilityRole="radio" accessibilityState={{ selected: on }}
      style={{ backgroundColor: on ? C.coral : C.white, borderColor: on ? C.coral : C.coralSoft, borderWidth: 1.5, borderRadius: 999, paddingHorizontal: 14, paddingVertical: 10, flexDirection: 'row', gap: 6, alignItems: 'center' }}>
      <Text>{emoji}</Text>
      <Text style={{ fontFamily: F.semi, color: on ? '#fff' : C.berry }}>{label}</Text>
    </Pressable>
  )
}
