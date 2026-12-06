// One hook that wires every "start SOS without the button" path, driven by TriggerPrefs:
//  • power ×2  — native watcher (modules/sos-gesture); opens /sos?auto=1&src=power
//  • shake     — accelerometer (advanced, off by default)
// Never crashes: on Expo Go / iOS / web the native parts are simply absent.
import { useEffect, useState } from 'react'
import { router, type Href } from 'expo-router'
import { getTriggerPrefs, onTriggerPrefsChange, DEFAULT_TRIGGERS, type TriggerPrefs } from './storage'
import { SosGesture } from '../../modules/sos-gesture'
import { useShakeToSos } from './useShakeToSos'

export function useSosTriggers() {
  const [prefs, setPrefs] = useState<TriggerPrefs>(DEFAULT_TRIGGERS)
  useEffect(() => { getTriggerPrefs().then(setPrefs); return onTriggerPrefsChange(setPrefs) }, [])
  useShakeToSos(prefs.shake, prefs.silent)
  // Keep the native power-button trigger in step with Silent SOS (it lives outside JS storage).
  useEffect(() => { SosGesture.setSilent(prefs.silent) }, [prefs.silent])
  useEffect(() => {
    if (!prefs.power || !SosGesture.available) return
    if (!SosGesture.isRunning()) SosGesture.start()
    const sub = SosGesture.onTrigger(() => router.navigate('/sos?auto=1&src=power' as Href))
    return () => sub.remove()
  }, [prefs.power])
  return prefs
}
