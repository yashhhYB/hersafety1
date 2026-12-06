// One relief routine: why it helps, steps with a per-step timer, Done.
import type React from 'react'
import { useEffect, useRef, useState } from 'react'
import { ScrollView, Text, View, Pressable } from 'react-native'
import { useLocalSearchParams, router } from 'expo-router'
import * as Haptics from 'expo-haptics'
import { Play, Pause, Check, ChevronRight } from 'lucide-react-native'
import { Screen, TopBar, Body, Card, Button, Small, Label, Progress, Tag } from '@/components/ui'
import { StretchPose, BreatheCalm, WalkSun, HeatComfort, StrengthPose } from '@/components/illustrations'
import { byId, type Art } from '@/data/relief'
import { useLang } from '@/lib/i18n'
import { useBreakpoint } from '@/lib/responsive'
import { C, F, S, T, TINT } from '@/theme'

const ART: Record<Art, (p: { size?: number }) => React.JSX.Element> = { stretch: StretchPose, breathe: BreatheCalm, walk: WalkSun, heat: HeatComfort, strength: StrengthPose }

export default function Relief() {
  const { id } = useLocalSearchParams<{ id: string }>()
  const { t } = useLang()
  const { scale, pad } = useBreakpoint()
  const r = byId(String(id))
  const [i, setI] = useState(0)
  const [left, setLeft] = useState<number | null>(null)
  const [running, setRunning] = useState(false)
  const [done, setDone] = useState(false)
  const tick = useRef<ReturnType<typeof setInterval> | null>(null)

  useEffect(() => { setLeft(r?.steps[i]?.seconds ?? null); setRunning(false) }, [i, r])
  useEffect(() => {
    if (!running) { if (tick.current) clearInterval(tick.current); return }
    tick.current = setInterval(() => setLeft((v) => {
      if (v == null) return v
      if (v <= 1) { Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {}); setRunning(false); return 0 }
      return v - 1
    }), 1000)
    return () => { if (tick.current) clearInterval(tick.current) }
  }, [running])

  if (!r) return <Screen><TopBar title="Relief" /></Screen>
  const Art = ART[r.art]
  const { bg, ink } = TINT[r.tint]
  const step = r.steps[i]
  const last = i === r.steps.length - 1
  const mm = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`

  return (
    <Screen>
      <TopBar title={r.title} />
      <ScrollView contentContainerStyle={{ padding: pad, gap: S.lg, paddingBottom: 48 }}>
        <Card bg={bg} style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          <View style={{ flex: 1, gap: 6 }}>
            <Tag label={t('relief_min', { n: r.minutes })} tint={r.tint === 'berry' ? 'lilac' : r.tint} />
            <Label color={r.tint === 'berry' ? C.berry : ink}>{t('relief_why')}</Label>
            <Body style={{ color: r.tint === 'berry' ? C.berry : ink, fontSize: T.small + 1, lineHeight: 20 }}>{r.why}</Body>
          </View>
          <Art size={scale(110)} />
        </Card>

        <Progress value={done ? r.steps.length : i} max={r.steps.length} color={ink === C.white ? C.berry : ink} />

        {done ? (
          <Card style={{ alignItems: 'center', gap: 12, paddingVertical: 28 }}>
            <View style={{ width: 64, height: 64, borderRadius: 32, backgroundColor: C.mint, alignItems: 'center', justifyContent: 'center' }}><Check color={C.mintInk} size={32} /></View>
            <Label>{t('relief_done')}</Label>
            <Button label="OK" variant="soft" onPress={() => router.back()} />
          </Card>
        ) : (
          <Card style={{ gap: 14 }}>
            <Small>{`${i + 1} / ${r.steps.length}`}</Small>
            <Text style={{ fontFamily: F.semi, fontSize: T.h3 + 1, color: C.berry, lineHeight: 26 }}>{step.text}</Text>
            {left != null && (
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
                <Pressable onPress={() => setRunning(!running)} accessibilityLabel={running ? 'Pause' : 'Start timer'}
                  style={{ width: 56, height: 56, borderRadius: 28, backgroundColor: C.coral, alignItems: 'center', justifyContent: 'center' }}>
                  {running ? <Pause color="#fff" /> : <Play color="#fff" />}
                </Pressable>
                <Text style={{ fontFamily: F.display, fontSize: 36, color: C.berry }}>{mm(left)}</Text>
              </View>
            )}
            <Button label={last ? t('relief_done').split(' —')[0] : t('relief_next')} icon={last ? Check : ChevronRight}
              onPress={() => { if (last) setDone(true); else setI(i + 1) }} />
          </Card>
        )}

        <View style={{ gap: 6 }}>
          {r.steps.map((s, k) => (
            <Pressable key={k} onPress={() => { setI(k); setDone(false) }} style={{ flexDirection: 'row', gap: 10, alignItems: 'flex-start', opacity: k < i ? 0.5 : 1 }}>
              <View style={{ width: 22, height: 22, borderRadius: 11, backgroundColor: k === i ? C.coral : C.coralSoft, alignItems: 'center', justifyContent: 'center' }}>
                <Text style={{ fontFamily: F.bold, fontSize: 11, color: k === i ? '#fff' : C.coralDark }}>{k + 1}</Text>
              </View>
              <Body style={{ flex: 1, fontSize: T.small + 1, lineHeight: 20 }} muted={k !== i}>{s.text}</Body>
            </Pressable>
          ))}
        </View>
        {r.caution && <Card bg={C.butter} flat><Small color={C.butterInk}>⚠ {r.caution}</Small></Card>}
        <Small>{t('not_medical')}</Small>
      </ScrollView>
    </Screen>
  )
}
