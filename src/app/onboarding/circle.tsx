// 10 Safety Circle
import { useEffect, useState } from 'react'
import { Pressable, Text, TextInput, View } from 'react-native'
import { router, type Href } from 'expo-router'
import { Trash2 } from 'lucide-react-native'
import { Step } from '@/components/onboarding'
import { Button } from '@/components/ui'
import { useLang } from '@/lib/i18n'
import { getContacts, saveContacts, type Contact } from '@/lib/storage'
import { C, F } from '@/theme'

export default function Circle() {
  const { t } = useLang()
  const [list, setList] = useState<Contact[]>([])
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  useEffect(() => { getContacts().then(setList) }, [])

  async function add() {
    const p = phone.replace(/[^\d+]/g, '')
    if (!name.trim() || p.length < 10 || list.length >= 5) return
    const next = [...list, { name: name.trim(), phone: p }]
    setList(next); await saveContacts(next); setName(''); setPhone('')
  }
  async function remove(i: number) {
    const next = list.filter((_, j) => j !== i)
    setList(next); await saveContacts(next)
  }
  const input = { backgroundColor: C.white, borderRadius: 16, padding: 14, fontFamily: F.body, fontSize: 15, color: C.berry, borderWidth: 1, borderColor: C.coralSoft } as const

  return (
    <Step step={4} title={t('ob_circle')} sub={t('ob_circle_sub')} cta={list.length ? t('next') : t('skip')} onNext={() => router.push('/onboarding/triggers' as Href)}>
      {list.map((c, i) => (
        <View key={i} style={{ backgroundColor: C.white, borderRadius: 16, padding: 14, flexDirection: 'row', alignItems: 'center' }}>
          <View style={{ flex: 1 }}>
            <Text style={{ fontFamily: F.bold, color: C.berry }}>{c.name}</Text>
            <Text style={{ fontFamily: F.body, color: C.muted }}>{c.phone}</Text>
          </View>
          <Pressable onPress={() => remove(i)} accessibilityLabel={`Remove ${c.name}`}><Trash2 color={C.coralDark} size={22} /></Pressable>
        </View>
      ))}
      {list.length < 5 && (
        <>
          <TextInput placeholder={t('name')} placeholderTextColor={C.muted} value={name} onChangeText={setName} style={input} />
          <TextInput placeholder={t('phone')} placeholderTextColor={C.muted} keyboardType="phone-pad" value={phone} onChangeText={setPhone} style={input} />
          <Button label={`+ ${t('add')}`} variant="soft" onPress={add} />
        </>
      )}
    </Step>
  )
}
