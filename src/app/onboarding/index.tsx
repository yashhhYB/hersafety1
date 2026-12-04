// 01 Splash/Welcome + 07 Choose Language
import { useState } from 'react'
import { Text, View } from 'react-native'
import { HeroShield } from '@/components/illustrations'
import { router } from 'expo-router'
import { Step, Choice } from '@/components/onboarding'
import { LANGS, setLang, useLang } from '@/lib/i18n'
import { C, F } from '@/theme'

export default function Welcome() {
  const { lang, t } = useLang()
  const [picked, setPicked] = useState(lang)
  return (
    <Step step={1} title={t('ob_title')} sub={t('ob_sub')} cta={t('start')} onNext={() => router.push('/onboarding/stage')}>
      <View style={{ alignItems: 'center', marginVertical: 8 }}>
        <HeroShield size={200} />
      </View>
      <Text style={{ fontFamily: F.bold, color: C.berry, fontSize: 16 }}>{t('ob_lang')}</Text>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
        {LANGS.map((l) => (
          <View key={l.code} style={{ width: '47%' }}>
            <Choice label={l.label} selected={picked === l.code} onPress={() => { setPicked(l.code); setLang(l.code) }} />
          </View>
        ))}
      </View>
    </Step>
  )
}
