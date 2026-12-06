// Tiny i18n: 6 languages, no extra package. Language is saved on the phone.
// Kiro: add new keys to `en` first — the translation hook fills the others.
import { useSyncExternalStore } from 'react'
import AsyncStorage from '@react-native-async-storage/async-storage'
import { EXTRA, enExtra } from './i18n-extra'
import { EXTRA2, enExtra2 } from './i18n-extra2'
import { EXTRA3, enExtra3 } from './i18n-extra3'
import { EXTRA4, enExtra4 } from './i18n-extra4'
import { EXTRA5, enExtra5 } from './i18n-extra5'
import { EXTRA6, enExtra6 } from './i18n-extra6'

export const LANGS = [
  { code: 'en', label: 'English' },
  { code: 'hi', label: 'हिन्दी' },
  { code: 'mr', label: 'मराठी' },
  { code: 'ta', label: 'தமிழ்' },
  { code: 'bn', label: 'বাংলা' },
  { code: 'te', label: 'తెలుగు' },
] as const
export type Lang = (typeof LANGS)[number]['code']

const en = {
  tab_home: 'Home', tab_care: 'Care', tab_sos: 'SOS', tab_circle: 'Circle', tab_safety: 'Safety',
  hello: 'Hi there 👋',
  cycle_day: 'Cycle day', phase_period: 'Period', phase_follicular: 'Follicular', phase_ovulation: 'Ovulation', phase_luteal: 'Luteal',
  period_in: 'Period in {n} days', period_today: 'Period may start today', todays_tip: "Today's tip",
  nearby_help: 'Nearby help', ask: 'Ask HerSafety', call_181: 'Call 181', water: 'Water', safewalk: 'SafeWalk', fake_call: 'Fake call',
  hold_sos: 'Press and hold for SOS', shake_hint: 'Or shake your phone hard 3 times, anywhere in the app.',
  alerting_in: 'Alerting your Safety Circle in', cancel_ok: "Cancel — I'm OK",
  help_alerted: 'Help is being alerted', call_112: 'Call 112 now', im_safe: "I'm safe — stop",
  ob_title: 'Your safety and your cycle, in one private place.', ob_sub: 'Period care, SOS, SafeWalk and help nearby — in your language.', start: "Let's start", next: 'Next', skip: 'Skip',
  ob_lang: 'Choose your language', ob_stage: 'Which stage are you in?', ob_stage_sub: 'We tailor tips to you. Change it anytime.',
  st_teen: 'Teen (13–17)', st_young: 'Young adult', st_married: 'Married', st_ttc: 'Trying to conceive', st_pregnant: 'Pregnant', st_postpartum: 'New mother', st_menopause: 'Menopause',
  ob_cycle: 'Your cycle', ob_last: 'When did your last period start?', ob_len: 'Usual cycle length', ob_plen: 'Period length', days: 'days', ob_unsure: "I'm not sure — use 28 days",
  today: 'Today', days_ago: '{n} days ago',
  ob_circle: 'Your Safety Circle', ob_circle_sub: 'Add 1–5 people who get an SMS with your location when you press SOS.',
  name: 'Name', phone: 'Phone number', add: 'Add',
  ob_privacy: 'Our privacy promise', pv1: 'Your cycle and health data stay on this phone.', pv2: 'We never sell data. No ads.', pv3: 'AI questions are not stored.', pv4: 'Location is shared only when you press SOS or start SafeWalk.',
  agree: 'I understand — open HerSafety',
  sw_title: 'SafeWalk', sw_sub: 'We check on you. If you don’t reply, your circle is alerted.', sw_how_long: 'How long is your walk?', min: 'min',
  sw_start: 'Start SafeWalk', sw_active: 'SafeWalk is on', sw_left: 'left', sw_arrived: "I've arrived safely", sw_ok_q: 'Are you OK?', sw_ok_sub: 'Tap within {n} s or we alert your circle.', sw_ok: "Yes, I'm OK (+5 min)",
  sw_no_circle: 'Add someone to your Safety Circle first.',
  not_medical: 'General information, not medical advice.',
}
type BaseDict = typeof en
type Dict = BaseDict & typeof enExtra & typeof enExtra2 & typeof enExtra3 & typeof enExtra4 & typeof enExtra5 & typeof enExtra6
export type Key = keyof Dict

const hi: BaseDict = {
  tab_home: 'होम', tab_care: 'देखभाल', tab_sos: 'SOS', tab_circle: 'सर्कल', tab_safety: 'सुरक्षा',
  hello: 'नमस्ते 👋',
  cycle_day: 'चक्र का दिन', phase_period: 'पीरियड', phase_follicular: 'फॉलिक्युलर', phase_ovulation: 'ओव्यूलेशन', phase_luteal: 'ल्यूटियल',
  period_in: '{n} दिन में पीरियड', period_today: 'आज पीरियड शुरू हो सकता है', todays_tip: 'आज की सलाह',
  nearby_help: 'पास की मदद', ask: 'HerSafety से पूछें', call_181: '181 पर कॉल', water: 'पानी', safewalk: 'सेफवॉक', fake_call: 'नकली कॉल',
  hold_sos: 'SOS के लिए दबाकर रखें', shake_hint: 'या फ़ोन को 3 बार ज़ोर से हिलाएँ।',
  alerting_in: 'आपके सेफ़्टी सर्कल को अलर्ट', cancel_ok: 'रद्द करें — मैं ठीक हूँ',
  help_alerted: 'मदद को सूचना दी जा रही है', call_112: 'अभी 112 पर कॉल करें', im_safe: 'मैं सुरक्षित हूँ — बंद करें',
  ob_title: 'आपकी सुरक्षा और आपका चक्र, एक निजी जगह पर।', ob_sub: 'पीरियड केयर, SOS, सेफवॉक और पास की मदद — आपकी भाषा में।', start: 'शुरू करें', next: 'आगे', skip: 'छोड़ें',
  ob_lang: 'अपनी भाषा चुनें', ob_stage: 'आप किस दौर में हैं?', ob_stage_sub: 'सलाह आपके हिसाब से। कभी भी बदलें।',
  st_teen: 'किशोरी (13–17)', st_young: 'युवा', st_married: 'विवाहित', st_ttc: 'गर्भधारण की कोशिश', st_pregnant: 'गर्भवती', st_postpartum: 'नई माँ', st_menopause: 'रजोनिवृत्ति',
  ob_cycle: 'आपका चक्र', ob_last: 'आपका पिछला पीरियड कब शुरू हुआ?', ob_len: 'आम चक्र की लंबाई', ob_plen: 'पीरियड की अवधि', days: 'दिन', ob_unsure: 'पता नहीं — 28 दिन मानें',
  today: 'आज', days_ago: '{n} दिन पहले',
  ob_circle: 'आपका सेफ़्टी सर्कल', ob_circle_sub: '1–5 लोग जोड़ें जिन्हें SOS दबाने पर आपकी लोकेशन SMS से मिलेगी।',
  name: 'नाम', phone: 'फ़ोन नंबर', add: 'जोड़ें',
  ob_privacy: 'हमारा निजता वादा', pv1: 'आपका चक्र और स्वास्थ्य डेटा इसी फ़ोन पर रहता है।', pv2: 'हम डेटा कभी नहीं बेचते। कोई विज्ञापन नहीं।', pv3: 'AI से पूछे सवाल सेव नहीं होते।', pv4: 'लोकेशन सिर्फ़ SOS या सेफवॉक पर ही शेयर होती है।',
  agree: 'समझ गई — HerSafety खोलें',
  sw_title: 'सेफवॉक', sw_sub: 'हम आपका हाल पूछेंगे। जवाब न मिला तो सर्कल को अलर्ट।', sw_how_long: 'आपकी वॉक कितनी लंबी है?', min: 'मिनट',
  sw_start: 'सेफवॉक शुरू करें', sw_active: 'सेफवॉक चालू है', sw_left: 'बाकी', sw_arrived: 'मैं सुरक्षित पहुँच गई', sw_ok_q: 'क्या आप ठीक हैं?', sw_ok_sub: '{n} सेकंड में टैप करें, नहीं तो सर्कल को अलर्ट।', sw_ok: 'हाँ, ठीक हूँ (+5 मिनट)',
  sw_no_circle: 'पहले सेफ़्टी सर्कल में किसी को जोड़ें।',
  not_medical: 'सामान्य जानकारी, डॉक्टरी सलाह नहीं।',
}

const mr: BaseDict = {
  tab_home: 'होम', tab_care: 'काळजी', tab_sos: 'SOS', tab_circle: 'सर्कल', tab_safety: 'सुरक्षा',
  hello: 'नमस्कार 👋',
  cycle_day: 'पाळीचा दिवस', phase_period: 'पाळी', phase_follicular: 'फॉलिक्युलर', phase_ovulation: 'ओव्ह्युलेशन', phase_luteal: 'ल्युटियल',
  period_in: '{n} दिवसांत पाळी', period_today: 'आज पाळी सुरू होऊ शकते', todays_tip: 'आजचा सल्ला',
  nearby_help: 'जवळची मदत', ask: 'HerSafety ला विचारा', call_181: '181 ला कॉल', water: 'पाणी', safewalk: 'सेफवॉक', fake_call: 'खोटा कॉल',
  hold_sos: 'SOS साठी दाबून ठेवा', shake_hint: 'किंवा फोन 3 वेळा जोरात हलवा.',
  alerting_in: 'तुमच्या सेफ्टी सर्कलला अलर्ट', cancel_ok: 'रद्द करा — मी ठीक आहे',
  help_alerted: 'मदतीला कळवले जात आहे', call_112: 'आत्ता 112 ला कॉल करा', im_safe: 'मी सुरक्षित आहे — थांबवा',
  ob_title: 'तुमची सुरक्षा आणि तुमची पाळी, एका खाजगी जागी.', ob_sub: 'पाळीची काळजी, SOS, सेफवॉक आणि जवळची मदत — तुमच्या भाषेत.', start: 'सुरू करूया', next: 'पुढे', skip: 'वगळा',
  ob_lang: 'तुमची भाषा निवडा', ob_stage: 'तुम्ही कोणत्या टप्प्यात आहात?', ob_stage_sub: 'सल्ले तुमच्यासाठी. कधीही बदला.',
  st_teen: 'किशोरी (13–17)', st_young: 'तरुणी', st_married: 'विवाहित', st_ttc: 'बाळाचा विचार', st_pregnant: 'गरोदर', st_postpartum: 'नवीन आई', st_menopause: 'रजोनिवृत्ती',
  ob_cycle: 'तुमची पाळी', ob_last: 'मागची पाळी कधी सुरू झाली?', ob_len: 'नेहमीचे चक्र', ob_plen: 'पाळीचे दिवस', days: 'दिवस', ob_unsure: 'माहीत नाही — 28 दिवस धरा',
  today: 'आज', days_ago: '{n} दिवसांपूर्वी',
  ob_circle: 'तुमचे सेफ्टी सर्कल', ob_circle_sub: '1–5 जण जोडा — SOS दाबल्यावर त्यांना तुमचे लोकेशन SMS ने जाईल.',
  name: 'नाव', phone: 'फोन नंबर', add: 'जोडा',
  ob_privacy: 'आमचे गोपनीयता वचन', pv1: 'तुमची पाळी व आरोग्य माहिती याच फोनवर राहते.', pv2: 'आम्ही माहिती कधीच विकत नाही. जाहिराती नाहीत.', pv3: 'AI ला विचारलेले प्रश्न साठवले जात नाहीत.', pv4: 'लोकेशन फक्त SOS किंवा सेफवॉकवेळीच शेअर होते.',
  agree: 'समजले — HerSafety उघडा',
  sw_title: 'सेफवॉक', sw_sub: 'आम्ही तुमची चौकशी करू. उत्तर नाही तर सर्कलला अलर्ट.', sw_how_long: 'तुमची चाल किती वेळाची आहे?', min: 'मिनिटे',
  sw_start: 'सेफवॉक सुरू करा', sw_active: 'सेफवॉक चालू आहे', sw_left: 'उरले', sw_arrived: 'मी सुरक्षित पोहोचले', sw_ok_q: 'तुम्ही ठीक आहात ना?', sw_ok_sub: '{n} सेकंदात टॅप करा, नाहीतर सर्कलला अलर्ट.', sw_ok: 'हो, ठीक आहे (+5 मिनिटे)',
  sw_no_circle: 'आधी सेफ्टी सर्कलमध्ये कोणाला तरी जोडा.',
  not_medical: 'सामान्य माहिती, वैद्यकीय सल्ला नाही.',
}

const ta: BaseDict = {
  tab_home: 'முகப்பு', tab_care: 'பராமரிப்பு', tab_sos: 'SOS', tab_circle: 'வட்டம்', tab_safety: 'பாதுகாப்பு',
  hello: 'வணக்கம் 👋',
  cycle_day: 'சுழற்சி நாள்', phase_period: 'மாதவிடாய்', phase_follicular: 'ஃபாலிகுலர்', phase_ovulation: 'கருமுட்டை வெளியீடு', phase_luteal: 'லூட்டியல்',
  period_in: '{n} நாளில் மாதவிடாய்', period_today: 'இன்று மாதவிடாய் தொடங்கலாம்', todays_tip: 'இன்றைய குறிப்பு',
  nearby_help: 'அருகிலுள்ள உதவி', ask: 'HerSafety-யிடம் கேளுங்கள்', call_181: '181 அழைக்க', water: 'தண்ணீர்', safewalk: 'சேஃப்வாக்', fake_call: 'போலி அழைப்பு',
  hold_sos: 'SOS-க்கு அழுத்திப் பிடிக்கவும்', shake_hint: 'அல்லது போனை 3 முறை வேகமாக அசைக்கவும்.',
  alerting_in: 'உங்கள் பாதுகாப்பு வட்டத்துக்கு எச்சரிக்கை', cancel_ok: 'ரத்து — நான் நலம்',
  help_alerted: 'உதவிக்குத் தெரிவிக்கப்படுகிறது', call_112: 'இப்போதே 112 அழைக்கவும்', im_safe: 'நான் பாதுகாப்பாக உள்ளேன் — நிறுத்து',
  ob_title: 'உங்கள் பாதுகாப்பும் மாதவிடாயும், ஒரே தனிப்பட்ட இடத்தில்.', ob_sub: 'மாதவிடாய் பராமரிப்பு, SOS, சேஃப்வாக், அருகிலுள்ள உதவி — உங்கள் மொழியில்.', start: 'தொடங்குவோம்', next: 'அடுத்து', skip: 'தவிர்',
  ob_lang: 'உங்கள் மொழியைத் தேர்ந்தெடுக்கவும்', ob_stage: 'நீங்கள் எந்த நிலையில் உள்ளீர்கள்?', ob_stage_sub: 'குறிப்புகள் உங்களுக்கேற்ப. எப்போதும் மாற்றலாம்.',
  st_teen: 'பதின்வயது (13–17)', st_young: 'இளம் பெண்', st_married: 'திருமணமானவர்', st_ttc: 'கருத்தரிக்க முயற்சி', st_pregnant: 'கர்ப்பிணி', st_postpartum: 'புதிய தாய்', st_menopause: 'மாதவிடாய் நிறுத்தம்',
  ob_cycle: 'உங்கள் சுழற்சி', ob_last: 'கடைசி மாதவிடாய் எப்போது தொடங்கியது?', ob_len: 'வழக்கமான சுழற்சி', ob_plen: 'மாதவிடாய் நாட்கள்', days: 'நாட்கள்', ob_unsure: 'தெரியாது — 28 நாட்கள்',
  today: 'இன்று', days_ago: '{n} நாட்களுக்கு முன்',
  ob_circle: 'உங்கள் பாதுகாப்பு வட்டம்', ob_circle_sub: 'SOS அழுத்தும்போது உங்கள் இருப்பிடத்தை SMS-ல் பெற 1–5 பேரைச் சேர்க்கவும்.',
  name: 'பெயர்', phone: 'தொலைபேசி எண்', add: 'சேர்',
  ob_privacy: 'எங்கள் தனியுரிமை வாக்குறுதி', pv1: 'உங்கள் சுழற்சி, உடல்நலத் தகவல் இந்த போனில் மட்டுமே.', pv2: 'தகவலை விற்பதில்லை. விளம்பரமில்லை.', pv3: 'AI கேள்விகள் சேமிக்கப்படுவதில்லை.', pv4: 'SOS அல்லது சேஃப்வாக்கில் மட்டுமே இருப்பிடம் பகிரப்படும்.',
  agree: 'புரிந்தது — HerSafety திற',
  sw_title: 'சேஃப்வாக்', sw_sub: 'நாங்கள் உங்களைச் சரிபார்ப்போம். பதில் இல்லையெனில் வட்டத்துக்கு எச்சரிக்கை.', sw_how_long: 'உங்கள் நடை எவ்வளவு நேரம்?', min: 'நிமி',
  sw_start: 'சேஃப்வாக் தொடங்கு', sw_active: 'சேஃப்வாக் இயக்கத்தில்', sw_left: 'மீதம்', sw_arrived: 'பாதுகாப்பாக வந்துவிட்டேன்', sw_ok_q: 'நீங்கள் நலமா?', sw_ok_sub: '{n} விநாடிக்குள் தட்டவும், இல்லையெனில் எச்சரிக்கை.', sw_ok: 'ஆம், நலம் (+5 நிமி)',
  sw_no_circle: 'முதலில் பாதுகாப்பு வட்டத்தில் ஒருவரைச் சேர்க்கவும்.',
  not_medical: 'பொதுத் தகவல், மருத்துவ ஆலோசனை அல்ல.',
}

const bn: BaseDict = {
  tab_home: 'হোম', tab_care: 'যত্ন', tab_sos: 'SOS', tab_circle: 'সার্কেল', tab_safety: 'নিরাপত্তা',
  hello: 'নমস্কার 👋',
  cycle_day: 'চক্রের দিন', phase_period: 'পিরিয়ড', phase_follicular: 'ফলিকুলার', phase_ovulation: 'ওভুলেশন', phase_luteal: 'লুটিয়াল',
  period_in: '{n} দিনে পিরিয়ড', period_today: 'আজ পিরিয়ড শুরু হতে পারে', todays_tip: 'আজকের টিপস',
  nearby_help: 'কাছের সাহায্য', ask: 'HerSafety-কে জিজ্ঞেস করুন', call_181: '181-এ কল', water: 'জল', safewalk: 'সেফওয়াক', fake_call: 'নকল কল',
  hold_sos: 'SOS-এর জন্য চেপে ধরুন', shake_hint: 'অথবা ফোন 3 বার জোরে ঝাঁকান।',
  alerting_in: 'আপনার সেফটি সার্কেলকে সতর্ক করা হবে', cancel_ok: 'বাতিল — আমি ঠিক আছি',
  help_alerted: 'সাহায্যকে জানানো হচ্ছে', call_112: 'এখনই 112-এ কল করুন', im_safe: 'আমি নিরাপদ — থামান',
  ob_title: 'আপনার নিরাপত্তা আর পিরিয়ড, এক নিজস্ব জায়গায়।', ob_sub: 'পিরিয়ড কেয়ার, SOS, সেফওয়াক ও কাছের সাহায্য — আপনার ভাষায়।', start: 'শুরু করি', next: 'পরের', skip: 'বাদ দিন',
  ob_lang: 'আপনার ভাষা বেছে নিন', ob_stage: 'আপনি কোন পর্যায়ে আছেন?', ob_stage_sub: 'টিপস আপনার মতো করে। যেকোনো সময় বদলান।',
  st_teen: 'কিশোরী (13–17)', st_young: 'তরুণী', st_married: 'বিবাহিত', st_ttc: 'সন্তান চাইছেন', st_pregnant: 'গর্ভবতী', st_postpartum: 'নতুন মা', st_menopause: 'মেনোপজ',
  ob_cycle: 'আপনার চক্র', ob_last: 'শেষ পিরিয়ড কবে শুরু হয়েছিল?', ob_len: 'সাধারণ চক্রের দৈর্ঘ্য', ob_plen: 'পিরিয়ডের দিন', days: 'দিন', ob_unsure: 'জানি না — 28 দিন ধরুন',
  today: 'আজ', days_ago: '{n} দিন আগে',
  ob_circle: 'আপনার সেফটি সার্কেল', ob_circle_sub: 'SOS চাপলে যাঁরা আপনার লোকেশন SMS-এ পাবেন, এমন 1–5 জনকে যোগ করুন।',
  name: 'নাম', phone: 'ফোন নম্বর', add: 'যোগ করুন',
  ob_privacy: 'আমাদের গোপনীয়তার প্রতিশ্রুতি', pv1: 'আপনার চক্র ও স্বাস্থ্যের তথ্য এই ফোনেই থাকে।', pv2: 'আমরা কখনো তথ্য বিক্রি করি না। বিজ্ঞাপন নেই।', pv3: 'AI-কে করা প্রশ্ন সংরক্ষিত হয় না।', pv4: 'শুধু SOS বা সেফওয়াকে লোকেশন শেয়ার হয়।',
  agree: 'বুঝেছি — HerSafety খুলুন',
  sw_title: 'সেফওয়াক', sw_sub: 'আমরা খোঁজ নেব। সাড়া না দিলে সার্কেলকে সতর্ক করব।', sw_how_long: 'আপনার হাঁটা কতক্ষণের?', min: 'মিনিট',
  sw_start: 'সেফওয়াক শুরু', sw_active: 'সেফওয়াক চালু', sw_left: 'বাকি', sw_arrived: 'আমি নিরাপদে পৌঁছেছি', sw_ok_q: 'আপনি ঠিক আছেন?', sw_ok_sub: '{n} সেকেন্ডে ট্যাপ করুন, নইলে সতর্কতা যাবে।', sw_ok: 'হ্যাঁ, ঠিক আছি (+5 মিনিট)',
  sw_no_circle: 'আগে সেফটি সার্কেলে কাউকে যোগ করুন।',
  not_medical: 'সাধারণ তথ্য, চিকিৎসা পরামর্শ নয়।',
}

const te: BaseDict = {
  tab_home: 'హోమ్', tab_care: 'సంరక్షణ', tab_sos: 'SOS', tab_circle: 'సర్కిల్', tab_safety: 'భద్రత',
  hello: 'నమస్తే 👋',
  cycle_day: 'చక్రం రోజు', phase_period: 'పీరియడ్', phase_follicular: 'ఫాలిక్యులర్', phase_ovulation: 'అండోత్సర్గం', phase_luteal: 'ల్యూటియల్',
  period_in: '{n} రోజుల్లో పీరియడ్', period_today: 'ఈరోజు పీరియడ్ రావచ్చు', todays_tip: 'నేటి చిట్కా',
  nearby_help: 'దగ్గరలో సహాయం', ask: 'HerSafety ని అడగండి', call_181: '181 కి కాల్', water: 'నీళ్లు', safewalk: 'సేఫ్‌వాక్', fake_call: 'నకిలీ కాల్',
  hold_sos: 'SOS కోసం నొక్కి పట్టుకోండి', shake_hint: 'లేదా ఫోన్‌ను 3 సార్లు గట్టిగా ఊపండి.',
  alerting_in: 'మీ సేఫ్టీ సర్కిల్‌కి అలర్ట్', cancel_ok: 'రద్దు — నేను బాగున్నాను',
  help_alerted: 'సహాయానికి తెలియజేస్తున్నాం', call_112: 'ఇప్పుడే 112 కి కాల్ చేయండి', im_safe: 'నేను సురక్షితం — ఆపండి',
  ob_title: 'మీ భద్రత, మీ పీరియడ్స్ — ఒకే ప్రైవేట్ చోట.', ob_sub: 'పీరియడ్ కేర్, SOS, సేఫ్‌వాక్, దగ్గరి సహాయం — మీ భాషలో.', start: 'మొదలుపెడదాం', next: 'తర్వాత', skip: 'దాటవేయి',
  ob_lang: 'మీ భాషను ఎంచుకోండి', ob_stage: 'మీరు ఏ దశలో ఉన్నారు?', ob_stage_sub: 'చిట్కాలు మీకు తగ్గట్టు. ఎప్పుడైనా మార్చండి.',
  st_teen: 'టీనేజ్ (13–17)', st_young: 'యువతి', st_married: 'వివాహిత', st_ttc: 'గర్భం కోసం ప్రయత్నం', st_pregnant: 'గర్భిణి', st_postpartum: 'కొత్త తల్లి', st_menopause: 'మెనోపాజ్',
  ob_cycle: 'మీ చక్రం', ob_last: 'చివరి పీరియడ్ ఎప్పుడు మొదలైంది?', ob_len: 'సాధారణ చక్రం', ob_plen: 'పీరియడ్ రోజులు', days: 'రోజులు', ob_unsure: 'తెలియదు — 28 రోజులు',
  today: 'ఈరోజు', days_ago: '{n} రోజుల క్రితం',
  ob_circle: 'మీ సేఫ్టీ సర్కిల్', ob_circle_sub: 'SOS నొక్కినప్పుడు మీ లొకేషన్ SMS లో పొందే 1–5 మందిని జోడించండి.',
  name: 'పేరు', phone: 'ఫోన్ నంబర్', add: 'జోడించు',
  ob_privacy: 'మా గోప్యతా హామీ', pv1: 'మీ పీరియడ్, ఆరోగ్య సమాచారం ఈ ఫోన్‌లోనే ఉంటుంది.', pv2: 'మేము డేటా అమ్మం. ప్రకటనలు లేవు.', pv3: 'AI ప్రశ్నలు సేవ్ కావు.', pv4: 'SOS లేదా సేఫ్‌వాక్‌లో మాత్రమే లొకేషన్ షేర్ అవుతుంది.',
  agree: 'అర్థమైంది — HerSafety తెరువు',
  sw_title: 'సేఫ్‌వాక్', sw_sub: 'మేము మిమ్మల్ని అడుగుతాం. జవాబు లేకపోతే సర్కిల్‌కి అలర్ట్.', sw_how_long: 'మీ నడక ఎంతసేపు?', min: 'నిమి',
  sw_start: 'సేఫ్‌వాక్ ప్రారంభం', sw_active: 'సేఫ్‌వాక్ ఆన్‌లో ఉంది', sw_left: 'మిగిలింది', sw_arrived: 'నేను సురక్షితంగా చేరాను', sw_ok_q: 'మీరు బాగున్నారా?', sw_ok_sub: '{n} సెకన్లలో నొక్కండి, లేకపోతే అలర్ట్.', sw_ok: 'అవును, బాగున్నాను (+5 నిమి)',
  sw_no_circle: 'ముందు సేఫ్టీ సర్కిల్‌లో ఎవరినైనా జోడించండి.',
  not_medical: 'సాధారణ సమాచారం, వైద్య సలహా కాదు.',
}

export const DICTS: Record<Lang, Dict> = {
  en: { ...en, ...EXTRA.en, ...EXTRA2.en, ...EXTRA3.en, ...EXTRA4.en, ...EXTRA5.en, ...EXTRA6.en }, hi: { ...hi, ...EXTRA.hi, ...EXTRA2.hi, ...EXTRA3.hi, ...EXTRA4.hi, ...EXTRA5.hi, ...EXTRA6.hi }, mr: { ...mr, ...EXTRA.mr, ...EXTRA2.mr, ...EXTRA3.mr, ...EXTRA4.mr, ...EXTRA5.mr, ...EXTRA6.mr },
  ta: { ...ta, ...EXTRA.ta, ...EXTRA2.ta, ...EXTRA3.ta, ...EXTRA4.ta, ...EXTRA5.ta, ...EXTRA6.ta }, bn: { ...bn, ...EXTRA.bn, ...EXTRA2.bn, ...EXTRA3.bn, ...EXTRA4.bn, ...EXTRA5.bn, ...EXTRA6.bn }, te: { ...te, ...EXTRA.te, ...EXTRA2.te, ...EXTRA3.te, ...EXTRA4.te, ...EXTRA5.te, ...EXTRA6.te },
}

let current: Lang = 'en'
const listeners = new Set<() => void>()
const KEY = 'hs.lang'

export function translate(lang: Lang, key: Key, vars?: Record<string, string | number>): string {
  let s: string = DICTS[lang]?.[key] ?? DICTS.en[key]
  if (vars) for (const [k, v] of Object.entries(vars)) s = s.replace(`{${k}}`, String(v))
  return s
}

export async function loadLang() {
  const saved = (await AsyncStorage.getItem(KEY)) as Lang | null
  if (saved && saved in DICTS) { current = saved; listeners.forEach((l) => l()) }
}
export async function setLang(l: Lang) {
  current = l
  listeners.forEach((fn) => fn())
  await AsyncStorage.setItem(KEY, l)
}

export function useLang() {
  const lang = useSyncExternalStore((cb) => { listeners.add(cb); return () => listeners.delete(cb) }, () => current)
  const t = (key: Key, vars?: Record<string, string | number>) => translate(lang, key, vars)
  return { lang, t }
}
