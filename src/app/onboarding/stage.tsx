// 08 Life Stage
import { useState } from 'react'
import { router } from 'expo-router'
import AsyncStorage from '@react-native-async-storage/async-storage'
import { Step, Choice } from '@/components/onboarding'
import { useLang, type Key } from '@/lib/i18n'
import type { LifeStage } from '@/lib/storage'

const stages: { id: LifeStage; key: Key }[] = [
  { id: 'teen', key: 'st_teen' }, { id: 'young', key: 'st_young' }, { id: 'married', key: 'st_married' },
  { id: 'ttc', key: 'st_ttc' }, { id: 'pregnant', key: 'st_pregnant' }, { id: 'postpartum', key: 'st_postpartum' }, { id: 'menopause', key: 'st_menopause' },
]

export default function Stage() {
  const { t } = useLang()
  const [stage, setStage] = useState<LifeStage | null>(null)
  async function next() {
    if (!stage) return
    await AsyncStorage.setItem('hs.draftStage', stage)
    // No period prediction for pregnancy / menopause — skip the cycle step.
    router.push(stage === 'pregnant' || stage === 'menopause' ? '/onboarding/circle' : '/onboarding/cycle')
  }
  return (
    <Step step={2} title={t('ob_stage')} sub={t('ob_stage_sub')} cta={t('next')} onNext={next} disabled={!stage}>
      {stages.map((s) => <Choice key={s.id} label={t(s.key)} selected={stage === s.id} onPress={() => setStage(s.id)} />)}
    </Step>
  )
}
