// 14 Cycle Calendar — month view with logged, predicted and fertile days.
import { useState } from 'react'
import { Pressable, Text, View } from 'react-native'
import { ChevronLeft, ChevronRight } from 'lucide-react-native'
import { dayKind, monthGrid, type Logs } from '@/lib/logs'
import type { CycleSettings } from '@/lib/cycle'
import { useLang } from '@/lib/i18n'
import { C, F } from '@/theme'

const style = {
  period: { bg: C.coral, fg: '#fff', border: C.coral },
  predicted: { bg: C.white, fg: C.coralDark, border: C.coral },
  fertile: { bg: C.mint, fg: C.mintInk, border: C.mint },
  ovulation: { bg: C.mintInk, fg: '#fff', border: C.mintInk },
} as const

export function CycleCalendar({ settings, logs }: { settings: CycleSettings; logs: Logs }) {
  const { t, lang } = useLang()
  const now = new Date()
  const [ym, setYm] = useState({ y: now.getUTCFullYear(), m: now.getUTCMonth() })
  const cells = monthGrid(ym.y, ym.m)
  const todayIso = now.toISOString().slice(0, 10)
  const title = new Date(Date.UTC(ym.y, ym.m, 1)).toLocaleDateString(lang === 'en' ? 'en-IN' : `${lang}-IN`, { month: 'long', year: 'numeric', timeZone: 'UTC' })
  const shift = (d: number) => setYm(({ y, m }) => { const n = new Date(Date.UTC(y, m + d, 1)); return { y: n.getUTCFullYear(), m: n.getUTCMonth() } })

  return (
    <View style={{ backgroundColor: C.white, borderRadius: 24, padding: 14, gap: 10 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center' }}>
        <Pressable onPress={() => shift(-1)} accessibilityLabel="Previous month" style={{ padding: 6 }}><ChevronLeft color={C.berry} /></Pressable>
        <Text style={{ flex: 1, textAlign: 'center', fontFamily: F.bold, fontSize: 16, color: C.berry }}>{title}</Text>
        <Pressable onPress={() => shift(1)} accessibilityLabel="Next month" style={{ padding: 6 }}><ChevronRight color={C.berry} /></Pressable>
      </View>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
        {cells.map((d, i) => {
          const k = d ? dayKind(d, settings, logs) : null
          const s = k ? style[k] : null
          return (
            <View key={i} style={{ width: `${100 / 7}%`, aspectRatio: 1, padding: 3 }}>
              {d && (
                <View style={{ flex: 1, borderRadius: 999, alignItems: 'center', justifyContent: 'center', backgroundColor: s?.bg ?? 'transparent', borderWidth: d === todayIso ? 2 : s ? 1.5 : 0, borderColor: d === todayIso ? C.berry : s?.border, borderStyle: k === 'predicted' ? 'dashed' : 'solid' }}>
                  <Text style={{ fontFamily: F.semi, fontSize: 13, color: s?.fg ?? C.berry }}>{Number(d.slice(8))}</Text>
                </View>
              )}
            </View>
          )
        })}
      </View>
      <View style={{ flexDirection: 'row', justifyContent: 'center', gap: 14 }}>
        <Legend color={C.coral} label={t('lg_period')} />
        <Legend color={C.coralSoft} label={t('lg_predicted')} dashed />
        <Legend color={C.mint} label={t('lg_fertile')} />
      </View>
    </View>
  )
}

function Legend({ color, label, dashed }: { color: string; label: string; dashed?: boolean }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
      <View style={{ width: 12, height: 12, borderRadius: 6, backgroundColor: color, borderWidth: dashed ? 1.5 : 0, borderColor: C.coral, borderStyle: 'dashed' }} />
      <Text style={{ fontFamily: F.body, fontSize: 12, color: C.muted }}>{label}</Text>
    </View>
  )
}
