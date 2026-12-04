// 32 Report / Incident diary — private, time-stamped notes she can share when ready.
import { useEffect, useState } from 'react'
import { Pressable, ScrollView, Share, Text, TextInput, View } from 'react-native'
import { router } from 'expo-router'
import { ChevronLeft, MapPin, Share2, Trash2, NotebookPen } from 'lucide-react-native'
import { Screen, H1, Body, Button, Card } from '@/components/ui'
import { addEntry, deleteEntry, formatEntry, getDiary, type DiaryEntry } from '@/lib/diary'
import { currentPosition } from '@/lib/sos'
import { useLang } from '@/lib/i18n'
import { C, F } from '@/theme'

export default function Diary() {
  const { t } = useLang()
  const [list, setList] = useState<DiaryEntry[]>([])
  const [text, setText] = useState('')
  const [withLoc, setWithLoc] = useState(false)
  const [busy, setBusy] = useState(false)
  useEffect(() => { getDiary().then(setList) }, [])

  async function save() {
    if (!text.trim()) return
    setBusy(true)
    const pos = withLoc ? await currentPosition() : null
    setList(await addEntry({ text, lat: pos?.lat, lon: pos?.lon }))
    setText(''); setWithLoc(false); setBusy(false)
  }

  return (
    <Screen>
      <ScrollView contentContainerStyle={{ padding: 20, gap: 14 }} keyboardShouldPersistTaps="handled">
        <Pressable onPress={() => router.back()} accessibilityLabel="Back"><ChevronLeft color={C.berry} /></Pressable>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
          <NotebookPen color={C.lilacInk} size={30} />
          <H1>{t('diary')}</H1>
        </View>
        <Body style={{ color: C.muted }}>{t('diary_sub')}</Body>

        <Card style={{ gap: 10 }}>
          <Text style={{ fontFamily: F.bold, color: C.berry }}>{t('diary_new')}</Text>
          <TextInput value={text} onChangeText={setText} multiline placeholder={t('diary_what')} placeholderTextColor={C.muted}
            style={{ minHeight: 110, backgroundColor: C.bg, borderRadius: 16, padding: 12, fontFamily: F.body, fontSize: 15, color: C.berry, textAlignVertical: 'top' }} />
          <Pressable onPress={() => setWithLoc(!withLoc)} style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }} accessibilityRole="checkbox" accessibilityState={{ checked: withLoc }}>
            <View style={{ width: 22, height: 22, borderRadius: 6, borderWidth: 2, borderColor: C.coral, backgroundColor: withLoc ? C.coral : 'transparent' }} />
            <MapPin color={C.berry} size={18} />
            <Text style={{ fontFamily: F.semi, color: C.berry }}>{t('diary_loc')}</Text>
          </Pressable>
          <Button label={busy ? '…' : t('diary_save')} onPress={save} disabled={busy || !text.trim()} style={{ opacity: text.trim() ? 1 : 0.5 }} />
        </Card>

        {list.length === 0 && <Body style={{ color: C.muted, textAlign: 'center' }}>{t('diary_empty')}</Body>}
        {list.map((e) => (
          <Card key={e.id} style={{ gap: 8 }}>
            <Text style={{ fontFamily: F.bold, color: C.lilacInk }}>
              {new Date(e.at).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}{e.lat != null ? '  📍' : ''}
            </Text>
            <Body>{e.text}</Body>
            <View style={{ flexDirection: 'row', gap: 16 }}>
              <Pressable onPress={() => Share.share({ message: formatEntry(e) })} style={{ flexDirection: 'row', gap: 6, alignItems: 'center' }}>
                <Share2 color={C.coral} size={18} /><Text style={{ fontFamily: F.bold, color: C.coral }}>{t('diary_share')}</Text>
              </Pressable>
              <Pressable onPress={async () => setList(await deleteEntry(e.id))} style={{ flexDirection: 'row', gap: 6, alignItems: 'center' }}>
                <Trash2 color={C.muted} size={18} /><Text style={{ fontFamily: F.semi, color: C.muted }}>{t('diary_delete')}</Text>
              </Pressable>
            </View>
          </Card>
        ))}
      </ScrollView>
    </Screen>
  )
}
