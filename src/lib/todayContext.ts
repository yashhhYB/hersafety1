// Builds the short, anonymous "today" context sent with an Ask HerSafety question so Adaption can
// personalise the answer. Contains cycle day/phase, today's log and pregnancy week only — never name,
// phone, contacts or location.
import { cycleDay, phaseFor, daysUntilNextPeriod } from './cycle'
import { getEffectiveCycle, getLogs } from './logs'
import { getProfile } from './storage'
import { weeksFromDueDate, weeksSinceBirth } from './pregnancy'

export async function todayContext(): Promise<string> {
  const date = new Date().toISOString().slice(0, 10)
  const [s, logs, p] = await Promise.all([getEffectiveCycle(), getLogs(), getProfile()])
  const parts: string[] = []
  const stage = p?.lifeStage ?? 'young'
  parts.push(`life stage: ${stage}`)
  if (stage === 'pregnant' && p?.dueDate) parts.push(`pregnant, week ${weeksFromDueDate(p.dueDate)}`)
  if (stage === 'postpartum' && p?.birthDate) parts.push(`gave birth ${weeksSinceBirth(p.birthDate)} weeks ago`)
  if (s && !['pregnant', 'postpartum', 'menopause'].includes(stage)) {
    parts.push(`cycle day ${cycleDay(s, date)} of ${s.cycleLength}, phase ${phaseFor(s, date)}, next period in ${daysUntilNextPeriod(s, date)} days`)
  }
  const l = logs[date]
  if (l) {
    const bits = [`flow ${l.flow}`, `cramps ${['none', 'mild', 'medium', 'strong'][l.cramps]}`]
    if (l.mood) bits.push(`mood ${l.mood}`)
    if (l.symptoms.length) bits.push(`symptoms ${l.symptoms.join(', ')}`)
    if (l.water != null) bits.push(`water ${l.water} glasses`)
    parts.push(`today's log: ${bits.join('; ')}`)
  } else parts.push('no log today')
  const h = new Date().getHours()
  parts.push(`local time ${h}:00`)
  return parts.join('. ')
}
