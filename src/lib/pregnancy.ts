// Pregnancy ("Expecting") mode — pure helpers. Clinical content follows WHO / Indian MoHFW
// antenatal guidance written as plain tables so it can be reviewed by a doctor. Not medical advice.

const DAY = 86_400_000
export const PREGNANCY_DAYS = 280

export type Trimester = 1 | 2 | 3

/** Weeks pregnant from the expected due date (EDD = LMP + 280 d). Clamped 0–42. */
export function weeksFromDueDate(dueDate: string, today = new Date()): number {
  const due = Date.parse(dueDate + 'T00:00:00')
  if (Number.isNaN(due)) return 0
  const days = PREGNANCY_DAYS - Math.round((due - startOfDay(today)) / DAY)
  return Math.max(0, Math.min(42, Math.floor(days / 7)))
}

/** Due date from the first day of the last period (Naegele's rule, 280 days). */
export function dueDateFromLmp(lmp: string): string {
  // Calendar maths in UTC: parsing as local time and printing with toISOString() lost a day in India (UTC+5:30).
  const d = new Date(Date.parse(lmp + 'T00:00:00Z') + PREGNANCY_DAYS * DAY)
  return d.toISOString().slice(0, 10)
}

export function daysToDue(dueDate: string, today = new Date()): number {
  const due = Date.parse(dueDate + 'T00:00:00')
  return Number.isNaN(due) ? 0 : Math.round((due - startOfDay(today)) / DAY)
}

export function trimester(weeks: number): Trimester {
  return weeks < 13 ? 1 : weeks < 28 ? 2 : 3
}

/** Weeks since birth for the "after birth" mode. */
export function weeksSinceBirth(birthDate: string, today = new Date()): number {
  const b = Date.parse(birthDate + 'T00:00:00')
  if (Number.isNaN(b)) return 0
  return Math.max(0, Math.floor((startOfDay(today) - b) / DAY / 7))
}

function startOfDay(d: Date) { return new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime() }

/**
 * Danger signs that need a hospital NOW (WHO "danger signs in pregnancy").
 * Each has an id so the UI can offer one-tap "Call 112 + share location".
 */
export const DANGER_SIGNS = [
  { id: 'bleeding', en: 'Bleeding from the vagina' },
  { id: 'headache', en: 'Severe headache or blurred vision' },
  { id: 'fits', en: 'Fits / convulsions' },
  { id: 'fever', en: 'High fever' },
  { id: 'pain', en: 'Strong belly pain that does not stop' },
  { id: 'water', en: 'Water breaking before 37 weeks' },
  { id: 'movement', en: 'Baby moving much less (after 28 weeks)' },
  { id: 'breath', en: 'Trouble breathing or chest pain' },
  { id: 'swelling', en: 'Sudden swelling of face or hands' },
] as const
export type DangerSignId = (typeof DANGER_SIGNS)[number]['id']

/** Safety-first tips by trimester (walking, travel, SOS). Plain language, reviewed wording. */
export const SAFETY_BY_TRIMESTER: Record<Trimester, string[]> = {
  1: [
    'Tiredness and dizziness are common — sit down before you feel faint, especially in heat or crowds.',
    'Keep a water bottle and a small snack in your bag for travel.',
    'Tell one person in your Safety Circle that you are pregnant so they know what to tell an ambulance.',
  ],
  2: [
    'Prefer routes with places to sit and clean toilets — SafeWalk now shows rest spots.',
    'Avoid crowded buses at peak time if you can; ask for the reserved seat, it is your right.',
    'Carry your ANC card / hospital number in your bag and in the app.',
  ],
  3: [
    'Save your delivery hospital as a SafeWalk preset — one tap plans the safest route there.',
    'Pack a hospital bag and keep an auto/cab number handy for any hour.',
    'If you have any danger sign, do not wait: tap "Danger sign" below to call 112 and alert your circle.',
  ],
}

/** After-birth safety and recovery notes by week range. */
export function postpartumTips(weeks: number): string[] {
  if (weeks < 2) return [
    'Heavy bleeding that soaks a pad in an hour, fever, or a very bad headache need a doctor today.',
    'Your circle can bring food and sit with you — ask. Rest is medical care now.',
  ]
  if (weeks < 6) return [
    'Feeling low or anxious for more than two weeks is common and treatable — tell your doctor or call 14416 (Tele-MANAS).',
    'Short walks in daylight are good; use SafeWalk with a short timer.',
  ]
  return [
    'Your 6-week check-up matters even if you feel fine.',
    'Periods may return any time from now; log the first one so predictions restart.',
  ]
}

/** Text added to SOS alerts so responders know. */
export function pregnancyAlertNote(weeks: number | null): string {
  return weeks ? `Pregnant, ${weeks} weeks.` : 'Pregnant.'
}

/** Hospital keywords (OSM names) that usually mean maternity / women’s care in India. */
export const MATERNITY_RE = /matern|women|mother|prasuti|prasooti|obstet|gyn|nursing home|mahila|child|birth|ivf|fertility/i
export function looksMaternity(name: string): boolean { return MATERNITY_RE.test(name) }
