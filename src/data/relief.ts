// Relief routines — step-by-step exercises for cramps, mood swings, bloating, fatigue, headache, back pain,
// sleep and phase-based movement. Written as plain data so a doctor/physio can review every line.
// Sources: ACOG "Dysmenorrhea: painful periods" (heat + exercise), NHS "Period pain", WHO physical-activity
// guidance, NIMHANS/Tele-MANAS self-care leaflets. Not medical advice; the app shows t('not_medical').
import type { Tint } from '@/theme'
import type { Phase } from '@/lib/cycle'

export type ReliefTag = 'cramps' | 'backache' | 'bloating' | 'headache' | 'fatigue' | 'sad' | 'irritable' | 'anxious' | 'sleep' | 'move'
export type Art = 'stretch' | 'breathe' | 'walk' | 'heat' | 'strength'

export interface Step { text: string; seconds?: number }
export interface Routine {
  id: string
  title: string
  tag: ReliefTag[]
  phase?: Phase[]
  minutes: number
  tint: Tint
  art: Art
  why: string
  steps: Step[]
  caution?: string
}

export const ROUTINES: Routine[] = [
  {
    id: 'cramp-flow', title: 'Cramp-ease stretch flow', tag: ['cramps', 'backache'], minutes: 6, tint: 'coral', art: 'stretch',
    why: 'Gentle stretching relaxes the pelvic and lower-back muscles that tense up with cramps and boosts blood flow, which eases the ache.',
    steps: [
      { text: "Child's pose: kneel, sit back on your heels, stretch arms forward, forehead down. Breathe slowly into your belly.", seconds: 60 },
      { text: 'Cat–cow: on hands and knees, arch your back up on the exhale, dip it down on the inhale. Slow and smooth.', seconds: 60 },
      { text: 'Knees-to-chest: lie on your back, hug both knees in, rock gently side to side.', seconds: 60 },
      { text: 'Supine twist: drop both knees to the left, arms out, look right. Then switch.', seconds: 90 },
      { text: 'Happy baby: hold the outsides of your feet, knees wide, rock a little.', seconds: 45 },
      { text: 'Rest on your back, one hand on the belly. Five slow breaths.', seconds: 45 },
    ],
    caution: 'Stop if pain gets sharp. Pain that stops your daily life every month deserves a doctor visit.',
  },
  {
    id: 'heat-breathe', title: 'Heat + belly breathing', tag: ['cramps'], minutes: 10, tint: 'peach', art: 'heat',
    why: 'Heat on the lower belly works about as well as a pain tablet for many women (ACOG), and slow breathing turns down the stress response that makes pain feel worse.',
    steps: [
      { text: 'Fill a hot-water bag or warm a towel. Place it low on your belly or lower back, over clothes.' },
      { text: 'Lie on your side with a pillow between your knees.' },
      { text: 'Breathe in through the nose for 4 counts, feel the belly rise.', seconds: 120 },
      { text: 'Breathe out through soft lips for 6 counts. Keep going — longer out-breath than in-breath.', seconds: 120 },
      { text: 'Stay with the heat 15–20 minutes. Sip warm water or ginger tea after.' },
    ],
    caution: 'Not too hot; never on bare skin for long. Not for use over a pregnant belly.',
  },
  {
    id: 'cramp-walk', title: '10-minute cramp walk', tag: ['cramps', 'fatigue', 'sad'], minutes: 10, tint: 'mint', art: 'walk',
    why: 'Light movement releases endorphins — your body’s own painkillers — and reduces prostaglandins, the chemicals behind cramps.',
    steps: [
      { text: 'Put on comfortable shoes. If it is dark, use SafeWalk and share your timer.' },
      { text: 'Walk at an easy pace for 3 minutes, shoulders relaxed.', seconds: 180 },
      { text: 'Pick up the pace a little for 4 minutes — you should still be able to talk.', seconds: 240 },
      { text: 'Slow down for 3 minutes. Roll your shoulders back a few times.', seconds: 180 },
    ],
  },
  {
    id: 'pelvic-tilt', title: 'Low-back release', tag: ['backache', 'cramps'], minutes: 5, tint: 'lilac', art: 'stretch',
    why: 'Period back pain comes from the same muscle tension as cramps. Pelvic tilts and bridges loosen it without strain.',
    steps: [
      { text: 'Lie on your back, knees bent, feet flat. Flatten your lower back into the floor, then release.', seconds: 60 },
      { text: 'Bridge: press through your heels and lift hips a few centimetres. Hold 5 seconds, lower slowly. ×8.', seconds: 90 },
      { text: 'Figure-four: cross right ankle over left knee, pull the left thigh toward you. Switch sides.', seconds: 90 },
      { text: "Finish in child's pose.", seconds: 45 },
    ],
  },
  {
    id: 'box-breath', title: 'Box breathing (4-4-4-4)', tag: ['anxious', 'irritable', 'sleep'], minutes: 4, tint: 'sky', art: 'breathe',
    why: 'Equal-count breathing slows the heart and signals safety to the nervous system. Used by nurses and athletes before stressful moments.',
    steps: [
      { text: 'Sit or lie comfortably. One hand on your belly.' },
      { text: 'Breathe in for 4 counts.', seconds: 4 },
      { text: 'Hold for 4 counts.', seconds: 4 },
      { text: 'Breathe out for 4 counts.', seconds: 4 },
      { text: 'Hold empty for 4 counts. Repeat the square for 3–4 minutes.', seconds: 180 },
    ],
  },
  {
    id: 'ground-54321', title: 'Grounding: 5-4-3-2-1', tag: ['anxious'], minutes: 3, tint: 'sky', art: 'breathe',
    why: 'Naming what your senses notice pulls attention out of a worry spiral and back into the room. Quick, silent, works anywhere — a bus, an exam hall, a lift.',
    steps: [
      { text: 'Name 5 things you can see.', seconds: 30 },
      { text: 'Name 4 things you can feel (your feet on the floor, the chair, your sleeve).', seconds: 30 },
      { text: 'Name 3 things you can hear.', seconds: 30 },
      { text: 'Name 2 things you can smell.', seconds: 20 },
      { text: 'Name 1 thing you can taste. Take one slow breath.', seconds: 20 },
    ],
  },
  {
    id: 'daylight-walk', title: 'Daylight mood walk', tag: ['sad', 'irritable', 'fatigue'], minutes: 12, tint: 'butter', art: 'walk',
    why: 'Ten minutes of daylight and movement lifts mood measurably in the luteal phase, when hormones dip. No gear, no cost.',
    steps: [
      { text: 'Go outside — balcony, terrace, lane or park. Morning light is best.' },
      { text: 'Walk at your own pace. Phone away, if you can.', seconds: 600 },
      { text: 'Notice three pleasant things on the way (a colour, a smell, a sound).' },
      { text: 'Back home: drink a glass of water and log your mood.' },
    ],
  },
  {
    id: 'three-lines', title: 'Three-line journal', tag: ['sad', 'irritable', 'anxious'], minutes: 3, tint: 'lilac', art: 'breathe',
    why: 'Putting a feeling into words lowers its intensity (it is called "affect labelling"). Three lines are enough — no diary needed.',
    steps: [
      { text: 'Line 1: "Right now I feel ___ ." Pick the closest word, no judging.' },
      { text: 'Line 2: "One thing that might be feeding it: ___ ." (sleep, hunger, a message, hormones — all count).' },
      { text: 'Line 3: "One small kind thing I can do for myself in the next hour: ___ ."' },
      { text: 'Do the small kind thing. Feeling very low for 2+ weeks? Tele-MANAS 14416 is free, 24×7.' },
    ],
  },
  {
    id: 'pmr-sleep', title: 'Wind-down for sleep', tag: ['sleep', 'anxious', 'irritable'], minutes: 8, tint: 'berry', art: 'breathe',
    why: 'Progressive muscle relaxation tenses and releases each muscle group so the body learns the difference and lets go. Helps luteal-phase insomnia.',
    steps: [
      { text: 'Lie in bed, lights low, phone face down.' },
      { text: 'Feet: curl your toes tight for 5 seconds, then let go completely.', seconds: 20 },
      { text: 'Legs: squeeze thighs and calves, hold, release.', seconds: 20 },
      { text: 'Belly and back: tighten, hold, release.', seconds: 20 },
      { text: 'Hands and arms: make fists, hold, release.', seconds: 20 },
      { text: 'Shoulders to ears, hold, drop. Face: scrunch, release.', seconds: 20 },
      { text: 'Breathe slowly. Let the bed hold all your weight.', seconds: 120 },
    ],
  },
  {
    id: 'legs-up', title: 'Legs up the wall', tag: ['bloating', 'fatigue', 'backache'], minutes: 6, tint: 'mint', art: 'stretch',
    why: 'Resting with legs raised helps fluid drain from swollen legs and calms the gut, easing bloating and heaviness.',
    steps: [
      { text: 'Sit sideways next to a wall, swing your legs up, lie back. Hips close to the wall.' },
      { text: 'Arms relaxed by your sides, palms up. Breathe into the belly.', seconds: 300 },
      { text: 'Bend knees, roll to one side, sit up slowly.' },
      { text: 'Sip warm water. Less salt and fizzy drinks today helps too.' },
    ],
    caution: 'Skip during heavy flow if it feels uncomfortable; skip if you have high blood pressure in pregnancy.',
  },
  {
    id: 'neck-release', title: 'Neck & jaw release for headache', tag: ['headache'], minutes: 5, tint: 'peach', art: 'stretch',
    why: 'Period headaches often come with neck and jaw tension. Releasing those muscles plus water and a dark room helps most mild ones.',
    steps: [
      { text: 'Drink a full glass of water first — dehydration is the commonest cause.' },
      { text: 'Ear-to-shoulder: tilt head right, hold 20 seconds, then left.', seconds: 40 },
      { text: 'Chin tucks: slide the chin straight back (make a double chin), hold 5 seconds. ×6.', seconds: 45 },
      { text: 'Unclench the jaw: let teeth part, tongue resting on the roof of the mouth.', seconds: 30 },
      { text: 'Press gently on the muscle between thumb and index finger for 30 seconds each hand.', seconds: 60 },
    ],
    caution: 'A sudden, worst-ever headache, or headache with blurred vision in pregnancy, needs a doctor now.',
  },
  {
    id: 'energiser', title: '8-minute energiser', tag: ['fatigue'], minutes: 8, tint: 'butter', art: 'strength',
    why: 'Short, light movement beats a nap for mid-day tiredness. Keep it easy — this is a wake-up, not a workout.',
    steps: [
      { text: 'March on the spot, arms swinging.', seconds: 60 },
      { text: 'Slow squats to a chair, stand tall. ×10.', seconds: 60 },
      { text: 'Wall push-ups. ×10.', seconds: 60 },
      { text: 'Side steps with arm reaches.', seconds: 60 },
      { text: 'Repeat the round once more, then shake out arms and legs.', seconds: 240 },
    ],
  },
  {
    id: 'phase-follicular', title: 'Follicular: 15-min cardio dance', tag: ['move'], phase: ['follicular'], minutes: 15, tint: 'mint', art: 'strength',
    why: 'Oestrogen is rising after your period — energy and recovery are at their best. A good week for cardio and trying something new.',
    steps: [
      { text: 'Play 4 songs you love. Warm up: march and roll shoulders through song 1.', seconds: 210 },
      { text: 'Songs 2–3: dance, step-touch, grapevine, knee lifts — anything that gets you breathing harder.', seconds: 420 },
      { text: 'Song 4: slow down, big arm circles, long calf stretch, forward fold.', seconds: 210 },
    ],
  },
  {
    id: 'phase-ovulation', title: 'Ovulation: 15-min strength', tag: ['move'], phase: ['ovulation'], minutes: 15, tint: 'coral', art: 'strength',
    why: 'Around ovulation strength and confidence peak. Bodyweight strength now protects bones for later life.',
    steps: [
      { text: 'Warm-up: 1 minute marching, 10 arm circles each way.', seconds: 90 },
      { text: 'Squats ×12 · wall or knee push-ups ×10 · glute bridges ×12 · plank 20 s. Rest 45 s.', seconds: 180 },
      { text: 'Repeat the round 3 times.', seconds: 540 },
      { text: 'Stretch quads, chest and hips.', seconds: 90 },
    ],
    caution: 'Ligaments are a little looser around ovulation — keep knees tracking over toes.',
  },
  {
    id: 'phase-luteal', title: 'Luteal: 12-min slow pilates', tag: ['move', 'bloating', 'irritable'], phase: ['luteal'], minutes: 12, tint: 'lilac', art: 'stretch',
    why: 'Progesterone rises and energy dips before a period. Slow, controlled movement keeps you moving without draining you, and eases bloating.',
    steps: [
      { text: 'Lie on your back. Pelvic tilts ×10, breathing out as you flatten.', seconds: 90 },
      { text: 'Dead bug: opposite arm and leg extend, slow. ×8 each side.', seconds: 120 },
      { text: 'Side-lying leg lifts ×12 each side.', seconds: 120 },
      { text: 'Bird-dog ×8 each side, long and steady.', seconds: 120 },
      { text: "Child's pose, then legs up the wall for 3 minutes.", seconds: 270 },
    ],
  },
  {
    id: 'phase-period', title: 'Period days: gentle yoga', tag: ['move', 'cramps'], phase: ['period'], minutes: 10, tint: 'coral', art: 'stretch',
    why: 'On heavy days rest is allowed. If you want to move, slow yoga eases cramps and lifts mood without inversions or strain.',
    steps: [
      { text: 'Seated side bends, 5 each side.', seconds: 60 },
      { text: 'Cat–cow, slow.', seconds: 90 },
      { text: 'Low lunge each side (knee on a folded blanket).', seconds: 120 },
      { text: 'Reclined butterfly: soles together, knees fall open, hands on belly.', seconds: 180 },
      { text: 'Rest on your side with a pillow.', seconds: 150 },
    ],
  },
]

export const byId = (id: string) => ROUTINES.find((r) => r.id === id)

/** Pick routines for today from the log (cramps level, mood, symptoms) and the cycle phase. Max 4, no duplicates. */
export function suggest(opts: { cramps?: number; mood?: string; symptoms?: string[]; phase?: Phase; hour?: number }): Routine[] {
  const tags: ReliefTag[] = []
  if ((opts.cramps ?? 0) >= 1) tags.push('cramps')
  if (opts.mood === 'sad') tags.push('sad')
  if (opts.mood === 'irritable') tags.push('irritable')
  if (opts.mood === 'anxious') tags.push('anxious')
  for (const s of opts.symptoms ?? []) {
    const k = s.toLowerCase()
    if (k.includes('bloat')) tags.push('bloating')
    if (k.includes('head')) tags.push('headache')
    if (k.includes('tired') || k.includes('fatigue')) tags.push('fatigue')
    if (k.includes('back')) tags.push('backache')
    if (k.includes('sleep') || k.includes('insomnia')) tags.push('sleep')
  }
  if ((opts.hour ?? 12) >= 21) tags.push('sleep')
  const out: Routine[] = []
  for (const tg of tags) for (const r of ROUTINES) if (r.tag.includes(tg) && !out.includes(r)) out.push(r)
  if (opts.phase) for (const r of ROUTINES) if (r.phase?.includes(opts.phase) && !out.includes(r)) out.push(r)
  if (!out.length) out.push(...ROUTINES.filter((r) => r.tag.includes('move')).slice(0, 2), ROUTINES[4])
  return out.slice(0, 4)
}
