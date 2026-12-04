// Loud alarm for SOS: repeats a spoken "Help!" message and vibrates in a strong pattern until stopped.
// Uses expo-speech + React Native Vibration — both already in the app, both free, no extra install.
// Tip shown in the UI: turn media volume up. (Phones don't let apps override the volume buttons.)
import { Vibration } from 'react-native'
import * as Speech from 'expo-speech'

export const ALARM_TEXT: Record<string, { text: string; language: string }> = {
  en: { text: 'Help! Help! I need help! Call the police!', language: 'en-IN' },
  hi: { text: 'बचाओ! बचाओ! मुझे मदद चाहिए! पुलिस को बुलाओ!', language: 'hi-IN' },
  mr: { text: 'वाचवा! वाचवा! मला मदत हवी आहे! पोलिसांना बोलवा!', language: 'mr-IN' },
  ta: { text: 'காப்பாற்றுங்கள்! உதவி! காவல்துறையை அழையுங்கள்!', language: 'ta-IN' },
  bn: { text: 'বাঁচাও! বাঁচাও! সাহায্য চাই! পুলিশ ডাকো!', language: 'bn-IN' },
  te: { text: 'కాపాడండి! సహాయం! పోలీసులను పిలవండి!', language: 'te-IN' },
}

/** SOS in Morse-like rhythm: long-long-long pauses so it is felt even in a bag. */
export const VIBRATION_PATTERN = [0, 800, 300, 800, 300, 800, 1200]

let running = false

export function alarmRunning() { return running }

export function startAlarm(lang = 'en') {
  if (running) return
  running = true
  const { text, language } = ALARM_TEXT[lang] ?? ALARM_TEXT.en
  try { Vibration.vibrate(VIBRATION_PATTERN, true) } catch { /* no vibrator */ }
  const say = () => {
    if (!running) return
    Speech.speak(text, { language, rate: 1.0, pitch: 1.1, onDone: () => { setTimeout(say, 300) }, onError: () => { setTimeout(say, 1500) } })
  }
  say()
}

export function stopAlarm() {
  running = false
  try { Vibration.cancel() } catch { /* ignore */ }
  try { Speech.stop() } catch { /* ignore */ }
}
