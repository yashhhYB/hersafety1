// Learn Hub — short, plain-language articles. General information, reviewed against public health sources;
// get a doctor to review before launch.
export interface Article { id: string; emoji: string; title: string; minutes: number; body: string[]; seeDoctor?: string[] }

export const ARTICLES: Article[] = [
  {
    id: 'pad-hygiene', emoji: '🩸', title: 'Pads, cups & hygiene', minutes: 2,
    body: [
      'Change a pad every 4–6 hours, even on light days. Wash hands before and after.',
      'A menstrual cup can be worn up to 8–12 hours. Boil it between periods. Ask a doctor first if you have an IUD.',
      'Cloth pads are fine if washed with soap and dried fully in the sun — damp cloth can cause infections.',
      'Wrap used pads in paper before throwing them away. Never flush them.',
    ],
    seeDoctor: ['Itching, burning or a bad smell', 'Fever with a cup or tampon in place'],
  },
  {
    id: 'pcos', emoji: '🔄', title: 'PCOS — the basics', minutes: 3,
    body: [
      'PCOS (polycystic ovary syndrome) affects about 1 in 10 women. It is common and manageable.',
      'Signs can include irregular or missed periods, acne, extra facial hair, hair thinning and weight gain.',
      'Daily movement, regular sleep and less sugary food help many women. A doctor can suggest treatment.',
      'PCOS can make it harder to get pregnant, but many women with PCOS do get pregnant, sometimes with help.',
    ],
    seeDoctor: ['Cycles longer than 35 days or fewer than 8 periods a year', 'Trying to conceive for 12 months (6 if over 35)'],
  },
  {
    id: 'anaemia', emoji: '🥬', title: 'Anaemia & iron', minutes: 2,
    body: [
      'More than half of women in India have anaemia (NFHS-5). Heavy periods make it more likely.',
      'Signs: tiredness, breathlessness on stairs, pale nails or eyelids, dizziness, hair fall.',
      'Iron-rich foods: green leafy vegetables, jaggery, dates, dals, rajma, chana, eggs, meat. Have them with lemon or amla (vitamin C) and avoid tea right after meals.',
      'Government centres give free iron tablets — ask at your nearest PHC or anganwadi.',
    ],
    seeDoctor: ['Very tired all the time', 'Soaking a pad every hour'],
  },
  {
    id: 'endometriosis', emoji: '💢', title: 'When period pain is not normal', minutes: 2,
    body: [
      'Some cramp pain is normal. Pain that stops school, work or sleep every month is not "just periods".',
      'Endometriosis is a common cause of severe pain — in India it is often found years late.',
      'Keep a pain log in HerSafety and show it to a gynaecologist. You deserve to be taken seriously.',
    ],
    seeDoctor: ['Pain that painkillers do not help', 'Pain during sex or passing stool', 'Trouble getting pregnant'],
  },
  {
    id: 'menopause', emoji: '🌙', title: 'Menopause made simple', minutes: 3,
    body: [
      'Menopause usually happens between 45 and 55. Periods become irregular for a few years first (perimenopause).',
      'Hot flushes, poor sleep, mood changes and joint pain are common. Cotton clothes, cool water and regular walks help.',
      'Bones get weaker after menopause: eat calcium-rich food (milk, curd, ragi, sesame) and get morning sun.',
    ],
    seeDoctor: ['Any bleeding 12 months after your last period', 'Hot flushes that stop daily life'],
  },
  {
    id: 'safe-travel', emoji: '🚕', title: 'Safer cabs & late travel', minutes: 2,
    body: [
      'Check the number plate and driver photo before you get in. Sit behind the driver, not in front.',
      'Share your ride or start SafeWalk in HerSafety so your circle knows your route and time.',
      'Keep the child lock in mind — if you feel unsafe, call 112. Police can track your call location.',
      'In the 112 India app you can also press SHOUT to alert nearby volunteers.',
    ],
  },
  {
    id: 'cyber', emoji: '📱', title: 'Online blackmail & morphed photos', minutes: 2,
    body: [
      'It is not your fault. Do not pay and do not delete the chats — take screenshots as proof.',
      'Report at cybercrime.gov.in or call 1930. You can file without going to a police station.',
      'StopNCII.org helps remove intimate images from big platforms without sharing the photo itself.',
      'Talk to one trusted person. Tele-MANAS 14416 is free if you feel overwhelmed.',
    ],
  },
  {
    id: 'dv-rights', emoji: '⚖️', title: 'Your rights at home & at work', minutes: 3,
    body: [
      'The Protection of Women from Domestic Violence Act covers physical, emotional, sexual and money abuse by a husband or his family.',
      'You can contact a Protection Officer or call 181 (Women Helpline) for shelter, legal help and counselling.',
      'At work, the POSH Act says every office with 10+ staff must have an Internal Committee. You can also complain on SHe-Box.',
      'Police must register a "Zero FIR" at any station, even if the crime happened elsewhere.',
    ],
  },
]
