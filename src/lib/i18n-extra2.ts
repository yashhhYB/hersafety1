// Strings for Discreet mode, Incident diary and the late-night card — 6 languages.
export const enExtra2 = {
  disc_title: 'Discreet mode', disc_sub: 'HerSafety opens as a working calculator. Type your PIN, then = to open the real app.',
  disc_pin: 'Choose a 4-digit PIN', disc_on: 'On. To open HerSafety: type your PIN, then =', disc_set: 'Turn on',
  diary: 'Incident diary', diary_sub: 'Write down what happened, privately. Date, time and place are added for you. Share it with police, NCW or a lawyer when you are ready.',
  diary_new: 'New entry', diary_what: 'What happened? Who, what was said or done…', diary_loc: 'Add my location', diary_save: 'Save entry',
  diary_share: 'Share', diary_empty: 'No entries yet. Notes written close to the event are strong evidence.', diary_delete: 'Delete',
  alarm_on: 'Sound loud alarm', alarm_off: 'Stop alarm', alarm_tip: 'Turn your volume up — the phone shouts for help.', f_all: 'All', k_police: 'Police', k_hospital: 'Hospitals', k_pharmacy: 'Pharmacies', call_btn: 'Call', ai_grounded: 'Adaption AI, checked against HerSafety’s verified answers ({n} sources).', nearby_cached: 'Showing places saved earlier (offline).', loc_last: 'Using your last known location — live sharing will update it.',
  ai_ask: 'Ask', ai_thinking: 'Getting a fuller answer…',
  night_t: 'Heading out late?', night_b: 'Start SafeWalk so your circle knows when you reach. A fake call can get you out of an awkward spot.',
}
type D = typeof enExtra2

const hi: D = {
  ai_ask: 'पूछें', ai_thinking: 'और पूरा जवाब ला रहे हैं…',
  alarm_on: 'तेज़ अलार्म बजाएँ', alarm_off: 'अलार्म बंद करें', alarm_tip: 'आवाज़ बढ़ाएँ — फ़ोन मदद के लिए चिल्लाएगा।', f_all: 'सभी', k_police: 'पुलिस', k_hospital: 'अस्पताल', k_pharmacy: 'दवा दुकान', call_btn: 'कॉल', ai_grounded: 'Adaption AI, HerSafety के जाँचे हुए जवाबों से मिलाकर ({n} स्रोत)।', nearby_cached: 'पहले सेव की गई जगहें दिखा रहे हैं (ऑफ़लाइन)।', loc_last: 'आपकी पिछली लोकेशन — लाइव शेयरिंग इसे अपडेट करेगी।',
  disc_title: 'छिपा मोड', disc_sub: 'HerSafety एक चलने वाले कैलकुलेटर की तरह खुलेगा। अपना PIN लिखें, फिर = दबाएँ।',
  disc_pin: '4 अंकों का PIN चुनें', disc_on: 'चालू। HerSafety खोलने के लिए: PIN लिखें, फिर =', disc_set: 'चालू करें',
  diary: 'घटना डायरी', diary_sub: 'जो हुआ, निजी तौर पर लिखें। तारीख, समय और जगह अपने-आप जुड़ जाती है। तैयार हों तब पुलिस, NCW या वकील को भेजें।',
  diary_new: 'नई एंट्री', diary_what: 'क्या हुआ? किसने, क्या कहा या किया…', diary_loc: 'मेरी लोकेशन जोड़ें', diary_save: 'एंट्री सेव करें',
  diary_share: 'शेयर करें', diary_empty: 'अभी कोई एंट्री नहीं। घटना के तुरंत बाद लिखे नोट मज़बूत सबूत होते हैं।', diary_delete: 'मिटाएँ',
  night_t: 'देर रात बाहर जा रही हैं?', night_b: 'सेफवॉक शुरू करें ताकि सर्कल को पता रहे आप कब पहुँचीं। नकली कॉल आपको अटपटी स्थिति से निकाल सकता है।',
}
const mr: D = {
  ai_ask: 'विचारा', ai_thinking: 'अधिक सविस्तर उत्तर आणत आहोत…',
  alarm_on: 'मोठा अलार्म वाजवा', alarm_off: 'अलार्म थांबवा', alarm_tip: 'आवाज वाढवा — फोन मदतीसाठी ओरडेल.', f_all: 'सर्व', k_police: 'पोलीस', k_hospital: 'रुग्णालये', k_pharmacy: 'औषध दुकाने', call_btn: 'कॉल', ai_grounded: 'Adaption AI, HerSafety च्या तपासलेल्या उत्तरांशी जुळवून ({n} स्रोत).', nearby_cached: 'आधी सेव केलेली ठिकाणे दाखवत आहोत (ऑफलाइन).', loc_last: 'तुमचे शेवटचे लोकेशन — लाइव्ह शेअरिंग ते अपडेट करेल.',
  disc_title: 'गुप्त मोड', disc_sub: 'HerSafety चालणाऱ्या कॅल्क्युलेटरसारखे उघडेल. तुमचा PIN टाइप करा, मग = दाबा.',
  disc_pin: '4 अंकी PIN निवडा', disc_on: 'चालू. HerSafety उघडण्यासाठी: PIN टाइप करा, मग =', disc_set: 'चालू करा',
  diary: 'घटना डायरी', diary_sub: 'जे घडले ते खाजगीपणे लिहा. तारीख, वेळ आणि ठिकाण आपोआप जोडले जाते. तयार असाल तेव्हा पोलीस, NCW किंवा वकिलांना पाठवा.',
  diary_new: 'नवीन नोंद', diary_what: 'काय घडले? कोणी, काय बोलले किंवा केले…', diary_loc: 'माझे लोकेशन जोडा', diary_save: 'नोंद सेव करा',
  diary_share: 'शेअर करा', diary_empty: 'अजून नोंदी नाहीत. घटनेनंतर लगेच लिहिलेल्या नोंदी भक्कम पुरावा ठरतात.', diary_delete: 'काढा',
  night_t: 'रात्री उशिरा बाहेर जात आहात?', night_b: 'सेफवॉक सुरू करा म्हणजे सर्कलला कळेल तुम्ही कधी पोहोचलात. खोटा कॉल अवघड परिस्थितीतून बाहेर काढू शकतो.',
}
const ta: D = {
  ai_ask: 'கேள்', ai_thinking: 'முழுமையான பதில் வருகிறது…',
  alarm_on: 'உரத்த அலாரம்', alarm_off: 'அலாரத்தை நிறுத்து', alarm_tip: 'ஒலியை அதிகரிக்கவும் — போன் உதவிக்கு கத்தும்.', f_all: 'அனைத்தும்', k_police: 'காவல்', k_hospital: 'மருத்துவமனை', k_pharmacy: 'மருந்தகம்', call_btn: 'அழை', ai_grounded: 'Adaption AI, HerSafety சரிபார்த்த பதில்களுடன் ({n} ஆதாரங்கள்).', nearby_cached: 'முன்பு சேமித்த இடங்கள் (ஆஃப்லைன்).', loc_last: 'உங்கள் கடைசி இருப்பிடம் — நேரலைப் பகிர்வு அதைப் புதுப்பிக்கும்.',
  disc_title: 'மறைவு முறை', disc_sub: 'HerSafety ஒரு இயங்கும் கால்குலேட்டராகத் திறக்கும். உங்கள் PIN-ஐ தட்டச்சு செய்து = அழுத்தவும்.',
  disc_pin: '4 இலக்க PIN தேர்வு செய்யவும்', disc_on: 'இயக்கத்தில். திறக்க: PIN, பிறகு =', disc_set: 'இயக்கு',
  diary: 'சம்பவ நாட்குறிப்பு', diary_sub: 'நடந்ததைத் தனிப்பட்ட முறையில் எழுதுங்கள். தேதி, நேரம், இடம் தானாகச் சேரும். தயாரானதும் காவல்துறை, NCW அல்லது வழக்கறிஞருக்குப் பகிருங்கள்.',
  diary_new: 'புதிய பதிவு', diary_what: 'என்ன நடந்தது? யார், என்ன சொன்னார்/செய்தார்…', diary_loc: 'என் இருப்பிடத்தைச் சேர்', diary_save: 'பதிவைச் சேமி',
  diary_share: 'பகிர்', diary_empty: 'இன்னும் பதிவுகள் இல்லை. சம்பவத்துக்குப் பின் உடனே எழுதிய குறிப்புகள் வலுவான ஆதாரம்.', diary_delete: 'நீக்கு',
  night_t: 'இரவில் தாமதமாக வெளியே போகிறீர்களா?', night_b: 'நீங்கள் சேர்ந்ததும் வட்டத்துக்குத் தெரிய சேஃப்வாக் தொடங்குங்கள். போலி அழைப்பு சங்கடமான சூழலிலிருந்து மீட்கும்.',
}
const bn: D = {
  ai_ask: 'জিজ্ঞেস করুন', ai_thinking: 'আরও পূর্ণ উত্তর আনা হচ্ছে…',
  alarm_on: 'জোরে অ্যালার্ম বাজান', alarm_off: 'অ্যালার্ম বন্ধ', alarm_tip: 'ভলিউম বাড়ান — ফোন সাহায্যের জন্য চিৎকার করবে।', f_all: 'সব', k_police: 'পুলিশ', k_hospital: 'হাসপাতাল', k_pharmacy: 'ওষুধের দোকান', call_btn: 'কল', ai_grounded: 'Adaption AI, HerSafety-র যাচাই করা উত্তরের সঙ্গে মিলিয়ে ({n} সূত্র)।', nearby_cached: 'আগে সেভ করা জায়গা দেখানো হচ্ছে (অফলাইন)।', loc_last: 'আপনার শেষ জানা লোকেশন — লাইভ শেয়ারিং আপডেট করবে।',
  disc_title: 'গোপন মোড', disc_sub: 'HerSafety একটি চালু ক্যালকুলেটরের মতো খুলবে। আপনার PIN লিখে = চাপুন।',
  disc_pin: '4 অঙ্কের PIN বেছে নিন', disc_on: 'চালু। খুলতে: PIN লিখুন, তারপর =', disc_set: 'চালু করুন',
  diary: 'ঘটনার ডায়েরি', diary_sub: 'যা ঘটেছে তা গোপনে লিখে রাখুন। তারিখ, সময় ও জায়গা নিজে থেকেই যোগ হয়। প্রস্তুত হলে পুলিশ, NCW বা আইনজীবীকে পাঠান।',
  diary_new: 'নতুন এন্ট্রি', diary_what: 'কী ঘটেছে? কে, কী বলেছে বা করেছে…', diary_loc: 'আমার লোকেশন যোগ করুন', diary_save: 'এন্ট্রি সেভ করুন',
  diary_share: 'শেয়ার করুন', diary_empty: 'এখনও কোনো এন্ট্রি নেই। ঘটনার পরপরই লেখা নোট শক্ত প্রমাণ।', diary_delete: 'মুছুন',
  night_t: 'রাতে দেরিতে বেরোচ্ছেন?', night_b: 'সেফওয়াক চালু করুন যাতে সার্কেল জানে আপনি কখন পৌঁছালেন। নকল কল অস্বস্তিকর পরিস্থিতি থেকে বের করতে পারে।',
}
const te: D = {
  ai_ask: 'అడగండి', ai_thinking: 'పూర్తి జవాబు తెస్తున్నాం…',
  alarm_on: 'పెద్ద అలారం మోగించు', alarm_off: 'అలారం ఆపు', alarm_tip: 'వాల్యూమ్ పెంచండి — ఫోన్ సహాయం కోసం అరుస్తుంది.', f_all: 'అన్నీ', k_police: 'పోలీసు', k_hospital: 'ఆసుపత్రులు', k_pharmacy: 'మందుల షాపులు', call_btn: 'కాల్', ai_grounded: 'Adaption AI, HerSafety ధృవీకరించిన జవాబులతో ({n} మూలాలు).', nearby_cached: 'ముందు సేవ్ చేసిన ప్రదేశాలు (ఆఫ్‌లైన్).', loc_last: 'మీ చివరి లొకేషన్ — లైవ్ షేరింగ్ దాన్ని అప్‌డేట్ చేస్తుంది.',
  disc_title: 'రహస్య మోడ్', disc_sub: 'HerSafety పనిచేసే కాలిక్యులేటర్‌లా తెరుచుకుంటుంది. మీ PIN టైప్ చేసి = నొక్కండి.',
  disc_pin: '4 అంకెల PIN ఎంచుకోండి', disc_on: 'ఆన్. తెరవడానికి: PIN, తర్వాత =', disc_set: 'ఆన్ చేయి',
  diary: 'సంఘటన డైరీ', diary_sub: 'జరిగిందాన్ని రహస్యంగా రాయండి. తేదీ, సమయం, ప్రదేశం ఆటోమేటిక్‌గా చేరుతాయి. సిద్ధమైనప్పుడు పోలీసు, NCW లేదా లాయర్‌కు పంపండి.',
  diary_new: 'కొత్త నమోదు', diary_what: 'ఏం జరిగింది? ఎవరు, ఏమన్నారు/చేశారు…', diary_loc: 'నా లొకేషన్ జోడించు', diary_save: 'నమోదు సేవ్',
  diary_share: 'షేర్', diary_empty: 'ఇంకా నమోదులు లేవు. సంఘటన తర్వాత వెంటనే రాసిన నోట్స్ బలమైన ఆధారం.', diary_delete: 'తొలగించు',
  night_t: 'రాత్రి ఆలస్యంగా బయటకు వెళ్తున్నారా?', night_b: 'మీరు చేరినప్పుడు సర్కిల్‌కి తెలిసేలా సేఫ్‌వాక్ ప్రారంభించండి. నకిలీ కాల్ ఇబ్బందికర పరిస్థితి నుండి బయటపడేస్తుంది.',
}
export const EXTRA2 = { en: enExtra2, hi, mr, ta, bn, te }
