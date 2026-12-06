// 28 SafeWalk Setup + 29 SafeWalk Live  (Kiro spec 09-safe-route)
// 1. "Where are you going?" → free place search (Photon / Nominatim).
// 2. Walking routes from two free routers (OSRM + Valhalla), scored with OpenStreetMap safety data
//    (main roads, street lights, shops open late, police) — at night the busy, lit road wins even if a bit longer.
// 3. She picks a route → circle gets an SMS with the live link; family page shows the planned line.
// 4. Live: her dot on the route, km left, "Are you OK?" if she leaves the route, "You have reached" near the end,
//    and the check-in timer + backup notifications + auto-SOS stay exactly as before.
import { useEffect, useRef, useState } from 'react'
import { ActivityIndicator, Linking, Pressable, ScrollView, Text, TextInput, View } from 'react-native'
import { router, useLocalSearchParams } from 'expo-router'
import * as Haptics from 'expo-haptics'
import { ChevronLeft, MapPin, Moon, Navigation, Search, Sun, Timer } from 'lucide-react-native'
import { NightWalk } from '@/components/illustrations'
import RouteMap from '@/components/RouteMap'
import { Screen, Button, Body, Card } from '@/components/ui'
import { Choice } from '@/components/onboarding'
import { useLang } from '@/lib/i18n'
import { getContacts, getProfile, type Contact } from '@/lib/storage'
import { alertCircle, buildSosMessage, currentPosition, call } from '@/lib/sos'
import { walkState, secondsLeft, formatMmSs, buildWalkStartMessage } from '@/lib/safewalk'
import { useLiveShare, type Fix } from '@/lib/useLiveShare'
import { scheduleWalkBackup, cancelWalkBackup } from '@/lib/safewalkNotify'
import {
  searchPlaces, planSafeRoutes, reasons, navigationLink, thin, trackStep, suggestedMinutes, isNight, lengthOf,
  type Coord, type PlaceHit, type RoutePlan, type ScoredRoute, type Track,
} from '@/lib/route'
import { C, F } from '@/theme'

const GRACE_MS = 60_000
type Dest = { name: string; lat: number; lon: number }

export default function SafeWalk() {
  const { t } = useLang()
  const [contacts, setContacts] = useState<Contact[]>([])
  const [here, setHere] = useState<Coord | null>(null)
  const [locFailed, setLocFailed] = useState(false)

  // planning
  const [query, setQuery] = useState('')
  const [hits, setHits] = useState<PlaceHit[]>([])
  const [searching, setSearching] = useState(false)
  const [dest, setDest] = useState<Dest | null>(null)
  const [plan, setPlan] = useState<RoutePlan | null>(null)
  const [planning, setPlanning] = useState(false)
  const [planErr, setPlanErr] = useState(false)
  const [selId, setSelId] = useState<string | null>(null)
  const [timerOnly, setTimerOnly] = useState(false)
  const [minutes, setMinutes] = useState(15)

  // walking
  const [deadline, setDeadline] = useState<number | null>(null)
  const [now, setNow] = useState(Date.now())
  const [walkLine, setWalkLine] = useState<Coord[] | null>(null)
  const [me, setMe] = useState<Coord | null>(null)
  const [leftM, setLeftM] = useState<number | null>(null)
  const [offAsk, setOffAsk] = useState(false)
  const [reached, setReached] = useState(false)
  const track = useRef<Track>({ offSince: null, asked: false })
  const offSent = useRef(false)
  const reachedOnce = useRef(false)
  const alerted = useRef(false)
  const liveUrl = useRef<string | null>(null)
  const walkRef = useRef<{ line: Coord[]; dest: Coord } | null>(null)

  const share = useLiveShare('safewalk', onFix)

  useEffect(() => { getContacts().then(setContacts) }, [])
  // Deep links: /safewalk?preset=hospital (saved delivery hospital) or /safewalk?q=<place name>
  const params = useLocalSearchParams<{ preset?: string; q?: string }>()
  useEffect(() => {
    if (params.preset === 'hospital') {
      getProfile().then((p) => { if (p?.hospital) pick({ name: p.hospital.name, detail: '', lat: p.hospital.lat, lon: p.hospital.lon }) })
    } else if (params.q) setQuery(params.q)
  }, [params.preset, params.q])
  useEffect(() => {
    currentPosition().then((p) => (p ? setHere([p.lat, p.lon]) : setLocFailed(true)))
  }, [])

  // Search as she types (debounced — the free servers ask for gentle use).
  useEffect(() => {
    if (dest || query.trim().length < 3) { setHits([]); return }
    let live = true
    setSearching(true)
    const id = setTimeout(async () => {
      try {
        const r = await searchPlaces(query, here ? { lat: here[0], lon: here[1] } : null)
        if (live) setHits(r)
      } catch { if (live) setHits([]) } finally { if (live) setSearching(false) }
    }, 500)
    return () => { live = false; clearTimeout(id) }
  }, [query, dest, here])

  async function pick(h: PlaceHit) {
    const d = { name: h.name, lat: h.lat, lon: h.lon }
    setDest(d); setHits([]); setQuery(h.name)
    await makePlan(d)
  }

  async function makePlan(d: Dest) {
    setPlanning(true); setPlanErr(false); setPlan(null)
    try {
      let from = here
      if (!from) { const p = await currentPosition(); if (p) { from = [p.lat, p.lon]; setHere(from) } }
      if (!from) { setLocFailed(true); return }
      const p = await planSafeRoutes({ lat: from[0], lon: from[1] }, d)
      setPlan(p)
      const best = p.routes.find((r) => r.recommended) ?? p.routes[0]
      setSelId(best?.id ?? null)
      if (best) setMinutes(suggestedMinutes(best.seconds))
    } catch { setPlanErr(true) } finally { setPlanning(false) }
  }

  function clearDest() { setDest(null); setPlan(null); setSelId(null); setQuery(''); setPlanErr(false) }

  const selected: ScoredRoute | null = plan?.routes.find((r) => r.id === selId) ?? null

  // Backup notifications so check-ins still happen if the app is closed or the screen locks.
  useEffect(() => {
    if (deadline) scheduleWalkBackup(deadline, GRACE_MS)
    else cancelWalkBackup()
  }, [deadline])
  useEffect(() => {
    if (!deadline) return
    const id = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(id)
  }, [deadline])

  const state = deadline ? walkState(now, deadline, GRACE_MS) : null

  useEffect(() => {
    if (state === 'checkin') Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning)
    if (state === 'alert' && !alerted.current) {
      alerted.current = true
      ;(async () => {
        const pos = await currentPosition()
        cancelWalkBackup()
        const profile = await getProfile()
        const pregnant = profile?.lifeStage === 'pregnant' || profile?.lifeStage === 'postpartum'
        await alertCircle(contacts, buildSosMessage(pos?.lat ?? null, pos?.lon ?? null, liveUrl.current, { pregnant }))
        router.replace('/sos-active')
      })()
    }
  }, [state])

  // Every GPS fix while walking: move her dot, km left, off-route and arrival checks.
  function onFix(f: Fix) {
    const p: Coord = [f.lat, f.lon]
    setMe(p)
    const w = walkRef.current
    if (!w) return
    const r = trackStep(track.current, p, f.accuracy, w.line, w.dest, f.at)
    track.current = r.track
    setLeftM(r.leftM)
    if (r.askNow) {
      setOffAsk(true)
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning)
      if (!offSent.current) { offSent.current = true; share.offRoute(true) }
    }
    if (!r.off && offSent.current) { offSent.current = false; setOffAsk(false); share.offRoute(false) }
    if (r.arrived && !reachedOnce.current) {
      reachedOnce.current = true
      setReached(true)
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)
    }
  }

  async function start() {
    const pos = here ? { lat: here[0], lon: here[1] } : await currentPosition()
    const route = !timerOnly && dest && selected ? selected : null
    const mins = minutes
    const started = pos ? await share.start(pos.lat, pos.lon, mins) : null
    liveUrl.current = started?.live ? started.link : null
    if (route && dest) {
      const line = thin(route.line, 300)
      walkRef.current = { line, dest: [dest.lat, dest.lon] }
      setWalkLine(line)
      setLeftM(Math.round(lengthOf(route.line)))
      share.route(line, dest)
    } else { walkRef.current = null; setWalkLine(null); setLeftM(null) }
    if (pos) setMe([pos.lat, pos.lon])
    track.current = { offSince: null, asked: false }
    offSent.current = false; reachedOnce.current = false
    setOffAsk(false); setReached(false)
    await alertCircle(contacts, buildWalkStartMessage(mins, started?.link ?? null, route ? dest?.name : null))
    alerted.current = false
    setNow(Date.now())
    setDeadline(Date.now() + mins * 60_000)
  }

  async function finish() {
    await share.stop()
    cancelWalkBackup()
    const where = dest && walkRef.current ? ` at ${dest.name}` : ''
    await alertCircle(contacts, `I've reached safely${where} — SafeWalk ended. (HerSafety)`)
    setDeadline(null)
    router.back()
  }

  // ---------------- planning screen ----------------
  if (!deadline) {
    const night = plan?.night ?? isNight(new Date())
    return (
      <Screen>
        <ScrollView contentContainerStyle={{ padding: 20, gap: 14, paddingBottom: 40 }} keyboardShouldPersistTaps="handled">
          <Pressable onPress={() => router.back()} accessibilityLabel="Back" style={{ flexDirection: 'row', alignItems: 'center' }}><ChevronLeft color={C.berry} /></Pressable>
          {!dest && <View style={{ alignItems: 'center' }}><NightWalk size={140} /></View>}
          <Text style={{ fontFamily: F.display, fontSize: 30, color: C.berry }}>{t('sw_title')}</Text>
          <Body style={{ color: C.muted }}>{t('sw_sub')}</Body>

          <View style={{ flexDirection: 'row', gap: 8, alignItems: 'center', backgroundColor: night ? C.lilac : C.butter, borderRadius: 16, padding: 12 }}>
            {night ? <Moon color={C.lilacInk} size={18} /> : <Sun color={C.butterInk} size={18} />}
            <Text style={{ flex: 1, fontFamily: F.semi, color: night ? C.lilacInk : C.butterInk }}>{t(night ? 'rt_night' : 'rt_day')}</Text>
          </View>

          {!timerOnly && (
            <>
              <Text style={{ fontFamily: F.bold, color: C.berry, marginTop: 4 }}>{t('rt_where')}</Text>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: C.white, borderRadius: 18, paddingHorizontal: 14, borderWidth: 1, borderColor: C.coralSoft }}>
                <Search color={C.muted} size={18} />
                <TextInput value={query} onChangeText={(v) => { if (dest) clearDest(); setQuery(v) }} placeholder={t('rt_search_ph')} placeholderTextColor={C.muted}
                  style={{ flex: 1, paddingVertical: 14, fontFamily: F.body, fontSize: 16, color: C.berry }} returnKeyType="search" />
                {searching && <ActivityIndicator color={C.coral} />}
                {dest && <Pressable onPress={clearDest}><Text style={{ fontFamily: F.bold, color: C.coral }}>{t('rt_change')}</Text></Pressable>}
              </View>
              <Text style={{ fontFamily: F.body, fontSize: 13, color: C.muted }}>• {t('rt_from_here')}</Text>
              {locFailed && <Card bg={C.butter}><Body style={{ color: C.butterInk }}>{t('rt_need_loc')}</Body></Card>}

              {hits.map((h, i) => (
                <Pressable key={`${h.lat},${h.lon},${i}`} onPress={() => pick(h)} style={{ flexDirection: 'row', gap: 10, alignItems: 'center', backgroundColor: C.white, borderRadius: 16, padding: 12 }}>
                  <MapPin color={C.coral} size={20} />
                  <View style={{ flex: 1 }}>
                    <Text style={{ fontFamily: F.bold, color: C.berry }}>{h.name}</Text>
                    {!!h.detail && <Text numberOfLines={1} style={{ fontFamily: F.body, fontSize: 13, color: C.muted }}>{h.detail}</Text>}
                  </View>
                </Pressable>
              ))}
              {!searching && !dest && query.trim().length >= 3 && hits.length === 0 && <Body style={{ color: C.muted }}>{t('rt_no_results')}</Body>}

              {planning && (
                <Card style={{ alignItems: 'center', gap: 10 }}>
                  <ActivityIndicator color={C.coral} size="large" />
                  <Body style={{ color: C.berry }}>{t('rt_planning')}</Body>
                </Card>
              )}
              {planErr && dest && (
                <Card bg={C.coralSoft} style={{ gap: 10 }}>
                  <Body style={{ color: C.coralDark }}>{t('rt_failed')}</Body>
                  <Button label={t('rt_retry')} variant="soft" onPress={() => makePlan(dest)} />
                </Card>
              )}

              {plan && dest && here && (
                <>
                  <RouteMap height={300} start={here} dest={[dest.lat, dest.lon]}
                    routes={plan.routes.map((r) => ({ id: r.id, line: r.line, recommended: r.recommended, selected: r.id === selId }))} />
                  {plan.dataStatus === 'failed' && (
                    <Card bg={C.butter} style={{ gap: 8 }}>
                      <Body style={{ color: C.butterInk }}>{t('rt_failed')}</Body>
                      <Button label={t('rt_retry')} variant="white" onPress={() => makePlan(dest)} />
                    </Card>
                  )}
                  {plan.routes.map((r) => (
                    <RouteCard key={r.id} r={r} night={plan.night} selected={r.id === selId} showScore={plan.dataStatus !== 'failed'}
                      onPress={() => { setSelId(r.id); setMinutes(suggestedMinutes(r.seconds)) }} />
                  ))}
                  <Text style={{ fontFamily: F.body, fontSize: 12, color: C.muted }}>{t('rt_disclaimer')}</Text>
                </>
              )}
            </>
          )}

          {(timerOnly || selected) && (
            <>
              <Text style={{ fontFamily: F.bold, color: C.berry, marginTop: 8 }}>{timerOnly ? t('sw_how_long') : t('rt_timer', { n: minutes })}</Text>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
                {(timerOnly ? [10, 15, 20, 30, 45, 60] : [minutes - 5, minutes, minutes + 10].filter((m) => m >= 5)).map((m) => (
                  <View key={m} style={{ width: '30%' }}><Choice label={`${m} ${t('min')}`} selected={minutes === m} onPress={() => setMinutes(m)} /></View>
                ))}
              </View>
            </>
          )}

          {contacts.length === 0 ? (
            <>
              <Card bg={C.butter}><Body style={{ color: C.butterInk }}>{t('sw_no_circle')}</Body></Card>
              <Button label={t('tab_circle')} onPress={() => router.navigate('/guardians')} />
            </>
          ) : (
            <>
              {(timerOnly || selected) && <Button label={timerOnly ? t('sw_start') : t('rt_start_route')} onPress={start} />}
              {selected && dest && (
                <Button label={t('rt_nav')} variant="white" onPress={() => Linking.openURL(navigationLink(selected.line, dest))} />
              )}
              <Pressable onPress={() => { setTimerOnly(!timerOnly); if (!timerOnly) setMinutes(15) }} style={{ flexDirection: 'row', gap: 6, alignItems: 'center', justifyContent: 'center', padding: 8 }}>
                <Timer color={C.muted} size={16} />
                <Text style={{ fontFamily: F.semi, color: C.muted }}>{timerOnly ? t('rt_where') : t('rt_timer_only')}</Text>
              </Pressable>
            </>
          )}
        </ScrollView>
      </Screen>
    )
  }

  // ---------------- live walk ----------------
  const checkin = state === 'checkin'
  if (checkin) {
    return (
      <Screen bg={C.coral}>
        <View style={{ flex: 1, padding: 24, justifyContent: 'center', alignItems: 'center', gap: 18 }}>
          <Text style={{ fontFamily: F.display, fontSize: 36, color: '#fff' }}>{t('sw_ok_q')}</Text>
          <Body style={{ color: '#fff', textAlign: 'center' }}>{t('sw_ok_sub', { n: secondsLeft(now, deadline + GRACE_MS) })}</Body>
          <Button label={t('sw_ok')} variant="white" style={{ alignSelf: 'stretch' }} onPress={() => setDeadline(Date.now() + 5 * 60_000)} />
          <Button label={t('sw_arrived')} variant="dark" style={{ alignSelf: 'stretch' }} onPress={finish} />
          <Button label={t('call_112')} variant="white" style={{ alignSelf: 'stretch' }} onPress={() => call('112')} />
        </View>
      </Screen>
    )
  }

  return (
    <Screen bg={C.berry}>
      <ScrollView contentContainerStyle={{ padding: 20, gap: 14, paddingBottom: 40 }}>
        <Text style={{ fontFamily: F.semi, color: '#fff', opacity: 0.85 }}>{t('sw_active')} · {contacts.map((c) => c.name).join(', ')}</Text>
        {dest && walkLine && <Text style={{ fontFamily: F.display, fontSize: 24, color: '#fff' }}>{t('rt_to', { name: dest.name })}</Text>}
        {walkLine && dest && (
          <RouteMap height={280} routes={[{ id: 'walk', line: walkLine, selected: true }]} dest={[dest.lat, dest.lon]} me={me} />
        )}

        {offAsk && (
          <Card bg={C.coral} style={{ gap: 10 }}>
            <Text style={{ fontFamily: F.display, fontSize: 22, color: '#fff' }}>{t('rt_off')}</Text>
            <Body style={{ color: '#fff' }}>{t('rt_off_sub')}</Body>
            <Button label={t('sw_ok')} variant="white" onPress={() => { setOffAsk(false); setDeadline((d) => (d ? Math.max(d, Date.now() + 5 * 60_000) : d)) }} />
          </Card>
        )}
        {reached && (
          <Card bg={C.mint} style={{ gap: 10 }}>
            <Text style={{ fontFamily: F.bold, fontSize: 17, color: C.mintInk }}>{t('rt_arrived_q')}</Text>
            <Button label={t('sw_arrived')} onPress={finish} />
          </Card>
        )}

        <View style={{ flexDirection: 'row', gap: 12 }}>
          <View style={{ flex: 1, backgroundColor: 'rgba(255,255,255,0.12)', borderRadius: 20, padding: 14, alignItems: 'center' }}>
            <Text style={{ fontFamily: F.display, fontSize: walkLine ? 40 : 84, color: '#fff' }}>{formatMmSs(secondsLeft(now, deadline))}</Text>
            <Text style={{ fontFamily: F.semi, color: '#fff', opacity: 0.8 }}>{t('sw_left')}</Text>
          </View>
          {walkLine && leftM != null && (
            <View style={{ flex: 1, backgroundColor: 'rgba(255,255,255,0.12)', borderRadius: 20, padding: 14, alignItems: 'center', justifyContent: 'center' }}>
              <Text style={{ fontFamily: F.display, fontSize: 28, color: '#fff' }}>{t('rt_left', { km: (leftM / 1000).toFixed(1) })}</Text>
              <Text style={{ fontFamily: F.semi, color: offAsk ? '#FFB3C1' : '#9FE8D0' }}>{offAsk ? t('rt_off') : t('rt_on_route')}</Text>
            </View>
          )}
        </View>

        {walkLine && dest && (
          <Pressable onPress={() => Linking.openURL(navigationLink(walkLine, dest))} style={{ flexDirection: 'row', gap: 8, alignItems: 'center', justifyContent: 'center', padding: 10 }}>
            <Navigation color="#fff" size={18} />
            <Text style={{ fontFamily: F.bold, color: '#fff' }}>{t('rt_nav')}</Text>
          </Pressable>
        )}
        <Button label={t('sw_arrived')} onPress={finish} />
        <Button label={t('call_112')} variant="white" onPress={() => call('112')} />
      </ScrollView>
    </Screen>
  )
}

function RouteCard({ r, night, selected, showScore, onPress }: { r: ScoredRoute; night: boolean; selected: boolean; showScore: boolean; onPress: () => void }) {
  const { t } = useLang()
  const why = reasons(r.metrics, night)
  const scoreColor = r.score >= 60 ? C.mintInk : r.score >= 35 ? C.butterInk : C.coralDark
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityState={{ selected }}
      style={{ backgroundColor: C.white, borderRadius: 20, padding: 14, gap: 8, borderWidth: 3, borderColor: selected ? C.coral : 'transparent' }}>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
        {r.recommended && <Badge bg={C.mint} fg={C.mintInk} label={`✓ ${t(night ? 'rt_safest_night' : 'rt_safest_day')}`} />}
        {r.fastest && <Badge bg={C.lilac} fg={C.lilacInk} label={t('rt_fastest')} />}
      </View>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
        <Text style={{ fontFamily: F.display, fontSize: 20, color: C.berry }}>{t('rt_min_km', { m: Math.round(r.seconds / 60), km: (r.meters / 1000).toFixed(1) })}</Text>
        {showScore && <Text style={{ fontFamily: F.bold, color: scoreColor }}>{t('rt_score', { n: r.score })}</Text>}
      </View>
      {showScore && (
        <View style={{ height: 8, backgroundColor: C.coralSoft, borderRadius: 4, overflow: 'hidden' }}>
          <View style={{ width: `${r.score}%`, height: 8, backgroundColor: scoreColor }} />
        </View>
      )}
      {showScore && why.map((w) => (
        <Text key={w.key} style={{ fontFamily: F.body, fontSize: 14, color: w.key === 'rt_lonely' || w.key === 'rt_thin_data' ? C.coralDark : C.muted }}>
          • {t(w.key as 'rt_main', w.n != null ? { n: w.n } : undefined)}
        </Text>
      ))}
    </Pressable>
  )
}

function Badge({ bg, fg, label }: { bg: string; fg: string; label: string }) {
  return <Text style={{ backgroundColor: bg, color: fg, fontFamily: F.bold, fontSize: 12, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 999, overflow: 'hidden' }}>{label}</Text>
}
