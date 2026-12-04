// 09 Your Cycle
import { useState } from 'react'
import { ScrollView, View } from 'react-native'
import { router } from 'expo-router'
import { Step, Choice, Stepper } from '@/components/onboarding'
import { useLang } from '@/lib/i18n'
import { saveCycle } from '@/lib/storage'

const isoDaysAgo = (n: number) => new Date(Date.now() - n * 86_400_000).toISOString().slice(0, 10)

export default function Cycle() {
  const { t } = useLang()
  const [ago, setAgo] = useState<number | null>(null)
  const [len, setLen] = useState(28)
  const [plen, setPlen] = useState(5)

  async function next() {
    await saveCycle({ lastPeriodStart: isoDaysAgo(ago ?? 0), cycleLength: len, periodLength: plen })
    router.push('/onboarding/circle')
  }

  return (
    <Step step={3} title={t('ob_cycle')} sub={t('ob_last')} cta={t('next')} onNext={next} disabled={ago === null}>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
        {Array.from({ length: 36 }).map((_, n) => (
          <View key={n} style={{ minWidth: 110 }}>
            <Choice label={n === 0 ? t('today') : t('days_ago', { n })} selected={ago === n} onPress={() => setAgo(n)} />
          </View>
        ))}
      </ScrollView>
      <Stepper label={t('ob_len')} value={len} onChange={setLen} min={21} max={45} unit={t('days')} />
      <Stepper label={t('ob_plen')} value={plen} onChange={setPlen} min={2} max={10} unit={t('days')} />
      <Choice label={t('ob_unsure')} selected={false} onPress={() => { setLen(28); setPlen(5); if (ago === null) setAgo(0) }} />
    </Step>
  )
}
