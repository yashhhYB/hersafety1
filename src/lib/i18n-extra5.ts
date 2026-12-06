// Strings for sprint S1b + S2-lite: SOS delivery status, Quick Settings tile, circle invites,
// onboarding "How you'll start SOS" — 6 languages. Honest copy: "sent" never means "delivered".
export const enExtra5 = {
  // SOS active — status line (one calm sentence per phase)
  sx_locating: 'Getting your location…', sx_alerting: 'Your SMS app is opening — press Send there.', sx_alerting_share: 'No Safety Circle yet — choose who to send it to.',
  sx_delivered: 'Message sent to your circle. Now call 112.', sx_delivered_done: 'Message sent and 112 called. Stay where people can see you.',
  sx_partial: 'Some messages did not go. Tap Resend — and call 112.', sx_failed: 'The message did not go. Tap Resend — or call 112 now.',
  // SOS active — recipients
  sx_recipients: 'Who gets your SOS', rs_queued: 'Waiting', rs_opened: 'Press Send', rs_sent: 'Sent', rs_failed: 'Not sent',
  sx_resend: 'Resend to {name}', sx_mark_sent: 'I sent it', sx_share_row: 'Share with someone you trust', sx_share_again: 'Share again',
  sx_note: 'HerSafety cannot see delivery reports. “Sent” means the message left through your SMS app.',
  // SOS active — checklist
  sx_check: 'Checklist', sx_check_circle: 'Circle messaged', sx_check_112: '112 called', sx_check_live: 'Live link shared', sx_n_of: '{a} of {b}',
  sx_live_none: 'No internet — the message carries your map location instead', sx_silent: 'Silent SOS — no sound', sx_test_112: 'Practice run — 112 was not dialled',
  // Where an SOS came from
  src_button: 'SOS button', src_shake: 'Shake', src_notification: 'Notification', src_widget: 'Home-screen widget', src_safewalk: 'SafeWalk missed check-in', src_duress: 'Duress PIN',
  // Quick Settings tile
  tile_title: 'Quick Settings tile', tile_sub: 'One tap from the pull-down panel — no need to open the app', tile_how: 'Add the tile: swipe down → pencil → drag HerSafety SOS',
  tile_notif: 'The “HerSafety is ready” notification also has an SOS button (when Power button ×2 is on).', fsi_allow: 'Allow full-screen alerts',
  // Circle invites
  inv_tell: 'Tell them', inv_msg: 'I added you as my safety contact in HerSafety. If you get an SOS from me it has my live location link — call me, then 112.',
  inv_privacy: 'How HerSafety handles privacy:', inv_preview_t: 'What they receive', inv_example: 'EXAMPLE',
  inv_preview_note: 'With internet, the link is a live map that follows you until you tap “I’m safe”.',
  a11y_call: 'Call {name}', a11y_remove: 'Remove {name}',
  // Onboarding — SOS triggers
  ob_trig_title: "How you'll start SOS", ob_trig_sub: 'Three ways to call for help. You can change these any time in the SOS tab.', ob_trig_later: 'Set up later',
}
type D = typeof enExtra5

const hi: D = {
  sx_locating: 'आपकी लोकेशन ली जा रही है…', sx_alerting: 'आपका SMS ऐप खुल रहा है — वहाँ Send दबाएँ।', sx_alerting_share: 'अभी सेफ़्टी सर्कल नहीं है — चुनें किसे भेजना है।',
  sx_delivered: 'सर्कल को संदेश भेज दिया गया। अब 112 पर कॉल करें।', sx_delivered_done: 'संदेश भेज दिया और 112 पर कॉल हो गई। ऐसी जगह रहें जहाँ लोग आपको देख सकें।',
  sx_partial: 'कुछ संदेश नहीं गए। “फिर भेजें” दबाएँ — और 112 पर कॉल करें।', sx_failed: 'संदेश नहीं गया। “फिर भेजें” दबाएँ — या अभी 112 पर कॉल करें।',
  sx_recipients: 'आपका SOS किसे जाता है', rs_queued: 'प्रतीक्षा में', rs_opened: 'Send दबाएँ', rs_sent: 'भेजा गया', rs_failed: 'नहीं गया',
  sx_resend: '{name} को फिर भेजें', sx_mark_sent: 'मैंने भेज दिया', sx_share_row: 'किसी भरोसेमंद को भेजें', sx_share_again: 'फिर शेयर करें',
  sx_note: 'HerSafety डिलीवरी रिपोर्ट नहीं देख सकता। “भेजा गया” का मतलब है कि संदेश आपके SMS ऐप से निकल गया।',
  sx_check: 'चेकलिस्ट', sx_check_circle: 'सर्कल को संदेश', sx_check_112: '112 पर कॉल', sx_check_live: 'लाइव लिंक शेयर', sx_n_of: '{b} में से {a}',
  sx_live_none: 'इंटरनेट नहीं — संदेश में आपकी मैप लोकेशन है', sx_silent: 'साइलेंट SOS — कोई आवाज़ नहीं', sx_test_112: 'अभ्यास — 112 डायल नहीं किया गया',
  src_button: 'SOS बटन', src_shake: 'फ़ोन हिलाना', src_notification: 'नोटिफ़िकेशन', src_widget: 'होम-स्क्रीन विजेट', src_safewalk: 'SafeWalk चेक-इन छूटा', src_duress: 'ड्यूरेस PIN',
  tile_title: 'क्विक सेटिंग्स टाइल', tile_sub: 'ऊपर से खींचने वाले पैनल से एक टैप — ऐप खोलने की ज़रूरत नहीं', tile_how: 'टाइल जोड़ें: ऊपर से नीचे स्वाइप करें → पेंसिल → “HerSafety SOS” खींचकर लाएँ',
  tile_notif: '“HerSafety is ready” नोटिफ़िकेशन में भी SOS बटन है (जब पावर बटन ×2 चालू हो)।', fsi_allow: 'फ़ुल-स्क्रीन अलर्ट की अनुमति दें',
  inv_tell: 'उन्हें बताएँ', inv_msg: 'मैंने आपको HerSafety में अपना सेफ़्टी कॉन्टैक्ट बनाया है। अगर मेरी तरफ़ से SOS आए तो उसमें मेरी लाइव लोकेशन का लिंक होगा — पहले मुझे कॉल करें, फिर 112 पर।',
  inv_privacy: 'HerSafety की प्राइवेसी:', inv_preview_t: 'उन्हें क्या मिलता है', inv_example: 'उदाहरण (EXAMPLE)',
  inv_preview_note: 'इंटरनेट हो तो लिंक एक लाइव मैप होता है जो “मैं सुरक्षित हूँ” दबाने तक आपके साथ चलता है।',
  a11y_call: '{name} को कॉल करें', a11y_remove: '{name} को हटाएँ',
  ob_trig_title: 'SOS कैसे शुरू होगा', ob_trig_sub: 'मदद बुलाने के तीन तरीके। SOS टैब में इन्हें कभी भी बदलें।', ob_trig_later: 'बाद में सेट करें',
}

const mr: D = {
  sx_locating: 'तुमचे लोकेशन घेत आहोत…', sx_alerting: 'तुमचे SMS अ‍ॅप उघडत आहे — तिथे Send दाबा.', sx_alerting_share: 'अजून सेफ्टी सर्कल नाही — कोणाला पाठवायचे ते निवडा.',
  sx_delivered: 'सर्कलला संदेश पाठवला. आता 112 ला कॉल करा.', sx_delivered_done: 'संदेश पाठवला आणि 112 ला कॉल झाला. लोक तुम्हाला पाहू शकतील अशा ठिकाणी थांबा.',
  sx_partial: 'काही संदेश गेले नाहीत. “पुन्हा पाठवा” दाबा — आणि 112 ला कॉल करा.', sx_failed: 'संदेश गेला नाही. “पुन्हा पाठवा” दाबा — किंवा आत्ता 112 ला कॉल करा.',
  sx_recipients: 'तुमचा SOS कोणाला जातो', rs_queued: 'प्रतीक्षेत', rs_opened: 'Send दाबा', rs_sent: 'पाठवला', rs_failed: 'गेला नाही',
  sx_resend: '{name} ला पुन्हा पाठवा', sx_mark_sent: 'मी पाठवला', sx_share_row: 'विश्वासू व्यक्तीला पाठवा', sx_share_again: 'पुन्हा शेअर करा',
  sx_note: 'HerSafety डिलिव्हरी रिपोर्ट पाहू शकत नाही. “पाठवला” म्हणजे संदेश तुमच्या SMS अ‍ॅपमधून निघाला.',
  sx_check: 'चेकलिस्ट', sx_check_circle: 'सर्कलला संदेश', sx_check_112: '112 ला कॉल', sx_check_live: 'लाइव्ह लिंक शेअर', sx_n_of: '{b} पैकी {a}',
  sx_live_none: 'इंटरनेट नाही — संदेशात तुमचे मॅप लोकेशन आहे', sx_silent: 'सायलेंट SOS — आवाज नाही', sx_test_112: 'सराव — 112 डायल केला नाही',
  src_button: 'SOS बटण', src_shake: 'फोन हलवणे', src_notification: 'नोटिफिकेशन', src_widget: 'होम-स्क्रीन विजेट', src_safewalk: 'SafeWalk चेक-इन चुकले', src_duress: 'ड्युरेस PIN',
  tile_title: 'क्विक सेटिंग्ज टाइल', tile_sub: 'वरून खाली ओढायच्या पॅनेलमधून एक टॅप — अ‍ॅप उघडायची गरज नाही', tile_how: 'टाइल जोडा: वरून खाली स्वाइप करा → पेन्सिल → “HerSafety SOS” ओढून आणा',
  tile_notif: '“HerSafety is ready” नोटिफिकेशनमध्येही SOS बटण आहे (पॉवर बटण ×2 चालू असताना).', fsi_allow: 'फुल-स्क्रीन अलर्टला परवानगी द्या',
  inv_tell: 'त्यांना सांगा', inv_msg: 'मी तुम्हाला HerSafety मध्ये माझा सेफ्टी कॉन्टॅक्ट म्हणून जोडले आहे. माझ्याकडून SOS आला तर त्यात माझ्या लाइव्ह लोकेशनची लिंक असेल — आधी मला कॉल करा, मग 112 ला.',
  inv_privacy: 'HerSafety ची प्रायव्हसी:', inv_preview_t: 'त्यांना काय मिळते', inv_example: 'उदाहरण (EXAMPLE)',
  inv_preview_note: 'इंटरनेट असेल तर लिंक लाइव्ह मॅप असते — “मी सुरक्षित आहे” दाबेपर्यंत ती तुमच्यासोबत हलते.',
  a11y_call: '{name} ला कॉल करा', a11y_remove: '{name} ला काढा',
  ob_trig_title: 'SOS कसा सुरू होईल', ob_trig_sub: 'मदत बोलावण्याचे तीन मार्ग. SOS टॅबमध्ये हे कधीही बदला.', ob_trig_later: 'नंतर सेट करा',
}

const ta: D = {
  sx_locating: 'உங்கள் இருப்பிடம் கண்டறியப்படுகிறது…', sx_alerting: 'உங்கள் SMS ஆப் திறக்கிறது — அங்கே Send அழுத்தவும்.', sx_alerting_share: 'இன்னும் பாதுகாப்பு வட்டம் இல்லை — யாருக்கு அனுப்புவது எனத் தேர்ந்தெடுக்கவும்.',
  sx_delivered: 'வட்டத்திற்குச் செய்தி அனுப்பப்பட்டது. இப்போது 112 அழைக்கவும்.', sx_delivered_done: 'செய்தி அனுப்பப்பட்டது, 112 அழைக்கப்பட்டது. மக்கள் பார்க்கும் இடத்தில் இருங்கள்.',
  sx_partial: 'சில செய்திகள் போகவில்லை. “மீண்டும் அனுப்பு” அழுத்தவும் — 112 அழைக்கவும்.', sx_failed: 'செய்தி போகவில்லை. “மீண்டும் அனுப்பு” அழுத்தவும் — அல்லது இப்போதே 112 அழைக்கவும்.',
  sx_recipients: 'உங்கள் SOS யாருக்குப் போகிறது', rs_queued: 'காத்திருக்கிறது', rs_opened: 'Send அழுத்தவும்', rs_sent: 'அனுப்பப்பட்டது', rs_failed: 'போகவில்லை',
  sx_resend: '{name}-க்கு மீண்டும் அனுப்பு', sx_mark_sent: 'நான் அனுப்பிவிட்டேன்', sx_share_row: 'நம்பகமான ஒருவருக்கு அனுப்புங்கள்', sx_share_again: 'மீண்டும் பகிர்',
  sx_note: 'HerSafety டெலிவரி அறிக்கைகளைப் பார்க்க முடியாது. “அனுப்பப்பட்டது” என்றால் செய்தி உங்கள் SMS ஆப்பிலிருந்து சென்றது என்று பொருள்.',
  sx_check: 'சரிபார்ப்புப் பட்டியல்', sx_check_circle: 'வட்டத்திற்குச் செய்தி', sx_check_112: '112 அழைப்பு', sx_check_live: 'நேரலை இணைப்பு பகிரப்பட்டது', sx_n_of: '{b}-இல் {a}',
  sx_live_none: 'இணையம் இல்லை — செய்தியில் உங்கள் வரைபட இருப்பிடம் உள்ளது', sx_silent: 'அமைதியான SOS — ஒலி இல்லை', sx_test_112: 'பயிற்சி — 112 அழைக்கப்படவில்லை',
  src_button: 'SOS பட்டன்', src_shake: 'போனை அசைத்தல்', src_notification: 'அறிவிப்பு', src_widget: 'முகப்புத்திரை விட்ஜெட்', src_safewalk: 'SafeWalk செக்-இன் தவறியது', src_duress: 'டியூரஸ் PIN',
  tile_title: 'விரைவு அமைப்புகள் டைல்', tile_sub: 'மேலிருந்து இழுக்கும் பேனலில் ஒரே தட்டு — ஆப்பைத் திறக்க வேண்டாம்', tile_how: 'டைலைச் சேர்க்க: மேலிருந்து கீழே ஸ்வைப் → பென்சில் → “HerSafety SOS”-ஐ இழுத்து விடுங்கள்',
  tile_notif: '“HerSafety is ready” அறிவிப்பிலும் SOS பட்டன் உள்ளது (பவர் பட்டன் ×2 இயக்கத்தில் இருக்கும்போது).', fsi_allow: 'முழுத்திரை எச்சரிக்கைகளை அனுமதிக்கவும்',
  inv_tell: 'அவர்களிடம் சொல்லுங்கள்', inv_msg: 'HerSafety-யில் உங்களை என் பாதுகாப்புத் தொடர்பாகச் சேர்த்துள்ளேன். என்னிடமிருந்து SOS வந்தால் அதில் என் நேரலை இருப்பிட இணைப்பு இருக்கும் — முதலில் என்னை அழையுங்கள், பிறகு 112.',
  inv_privacy: 'HerSafety தனியுரிமை:', inv_preview_t: 'அவர்களுக்கு என்ன கிடைக்கும்', inv_example: 'உதாரணம் (EXAMPLE)',
  inv_preview_note: 'இணையம் இருந்தால், “நான் பாதுகாப்பாக உள்ளேன்” அழுத்தும் வரை உங்களைப் பின்தொடரும் நேரலை வரைபடமாக இணைப்பு இருக்கும்.',
  a11y_call: '{name}-ஐ அழை', a11y_remove: '{name}-ஐ நீக்கு',
  ob_trig_title: 'SOS-ஐ எப்படித் தொடங்குவது', ob_trig_sub: 'உதவி அழைக்க மூன்று வழிகள். SOS தாவலில் எப்போது வேண்டுமானாலும் மாற்றலாம்.', ob_trig_later: 'பிறகு அமைக்கிறேன்',
}

const bn: D = {
  sx_locating: 'আপনার লোকেশন নেওয়া হচ্ছে…', sx_alerting: 'আপনার SMS অ্যাপ খুলছে — সেখানে Send চাপুন।', sx_alerting_share: 'এখনও সেফটি সার্কেল নেই — কাকে পাঠাবেন বেছে নিন।',
  sx_delivered: 'সার্কেলকে বার্তা পাঠানো হয়েছে। এখন 112-এ কল করুন।', sx_delivered_done: 'বার্তা পাঠানো হয়েছে, 112-এ কল হয়েছে। এমন জায়গায় থাকুন যেখানে লোকে আপনাকে দেখতে পায়।',
  sx_partial: 'কিছু বার্তা যায়নি। “আবার পাঠান” চাপুন — আর 112-এ কল করুন।', sx_failed: 'বার্তা যায়নি। “আবার পাঠান” চাপুন — অথবা এখনই 112-এ কল করুন।',
  sx_recipients: 'আপনার SOS কারা পায়', rs_queued: 'অপেক্ষায়', rs_opened: 'Send চাপুন', rs_sent: 'পাঠানো হয়েছে', rs_failed: 'যায়নি',
  sx_resend: '{name}-কে আবার পাঠান', sx_mark_sent: 'আমি পাঠিয়েছি', sx_share_row: 'বিশ্বস্ত কাউকে পাঠান', sx_share_again: 'আবার শেয়ার করুন',
  sx_note: 'HerSafety ডেলিভারি রিপোর্ট দেখতে পারে না। “পাঠানো হয়েছে” মানে বার্তাটি আপনার SMS অ্যাপ থেকে বেরিয়েছে।',
  sx_check: 'চেকলিস্ট', sx_check_circle: 'সার্কেলকে বার্তা', sx_check_112: '112-এ কল', sx_check_live: 'লাইভ লিংক শেয়ার', sx_n_of: '{b}-এর মধ্যে {a}',
  sx_live_none: 'ইন্টারনেট নেই — বার্তায় আপনার ম্যাপ লোকেশন আছে', sx_silent: 'নীরব SOS — কোনো শব্দ নেই', sx_test_112: 'অনুশীলন — 112 ডায়াল করা হয়নি',
  src_button: 'SOS বোতাম', src_shake: 'ফোন ঝাঁকানো', src_notification: 'নোটিফিকেশন', src_widget: 'হোম-স্ক্রিন উইজেট', src_safewalk: 'SafeWalk চেক-ইন মিস', src_duress: 'ডিউরেস PIN',
  tile_title: 'কুইক সেটিংস টাইল', tile_sub: 'উপর থেকে টানা প্যানেল থেকে এক ট্যাপ — অ্যাপ খোলার দরকার নেই', tile_how: 'টাইল যোগ করুন: উপর থেকে নিচে সোয়াইপ → পেনসিল → “HerSafety SOS” টেনে আনুন',
  tile_notif: '“HerSafety is ready” নোটিফিকেশনেও SOS বোতাম আছে (পাওয়ার বোতাম ×2 চালু থাকলে)।', fsi_allow: 'ফুল-স্ক্রিন অ্যালার্টের অনুমতি দিন',
  inv_tell: 'ওঁদের জানান', inv_msg: 'আমি আপনাকে HerSafety-তে আমার সেফটি কন্ট্যাক্ট হিসেবে যোগ করেছি। আমার কাছ থেকে SOS এলে তাতে আমার লাইভ লোকেশনের লিংক থাকবে — আগে আমাকে কল করুন, তারপর 112-এ।',
  inv_privacy: 'HerSafety-র গোপনীয়তা:', inv_preview_t: 'ওঁরা কী পান', inv_example: 'উদাহরণ (EXAMPLE)',
  inv_preview_note: 'ইন্টারনেট থাকলে লিংকটি একটি লাইভ ম্যাপ, যা “আমি নিরাপদ” চাপা পর্যন্ত আপনার সঙ্গে চলে।',
  a11y_call: '{name}-কে কল করুন', a11y_remove: '{name}-কে সরান',
  ob_trig_title: 'SOS কীভাবে শুরু হবে', ob_trig_sub: 'সাহায্য ডাকার তিনটি উপায়। SOS ট্যাবে যেকোনো সময় বদলাতে পারেন।', ob_trig_later: 'পরে সেট করব',
}

const te: D = {
  sx_locating: 'మీ లొకేషన్ తీసుకుంటున్నాం…', sx_alerting: 'మీ SMS యాప్ తెరుచుకుంటోంది — అక్కడ Send నొక్కండి.', sx_alerting_share: 'ఇంకా సేఫ్టీ సర్కిల్ లేదు — ఎవరికి పంపాలో ఎంచుకోండి.',
  sx_delivered: 'సర్కిల్‌కు సందేశం పంపబడింది. ఇప్పుడు 112 కి కాల్ చేయండి.', sx_delivered_done: 'సందేశం పంపబడింది, 112 కి కాల్ అయింది. జనం మిమ్మల్ని చూడగలిగే చోట ఉండండి.',
  sx_partial: 'కొన్ని సందేశాలు వెళ్లలేదు. “మళ్లీ పంపు” నొక్కండి — 112 కి కాల్ చేయండి.', sx_failed: 'సందేశం వెళ్లలేదు. “మళ్లీ పంపు” నొక్కండి — లేదా ఇప్పుడే 112 కి కాల్ చేయండి.',
  sx_recipients: 'మీ SOS ఎవరికి వెళ్తుంది', rs_queued: 'వేచి ఉంది', rs_opened: 'Send నొక్కండి', rs_sent: 'పంపబడింది', rs_failed: 'వెళ్లలేదు',
  sx_resend: '{name}కి మళ్లీ పంపు', sx_mark_sent: 'నేను పంపాను', sx_share_row: 'నమ్మకమైన వారికి పంపండి', sx_share_again: 'మళ్లీ షేర్ చేయి',
  sx_note: 'HerSafety డెలివరీ రిపోర్టులను చూడలేదు. “పంపబడింది” అంటే సందేశం మీ SMS యాప్ నుండి వెళ్లిందని అర్థం.',
  sx_check: 'చెక్‌లిస్ట్', sx_check_circle: 'సర్కిల్‌కు సందేశం', sx_check_112: '112 కి కాల్', sx_check_live: 'లైవ్ లింక్ షేర్', sx_n_of: '{b}లో {a}',
  sx_live_none: 'ఇంటర్నెట్ లేదు — సందేశంలో మీ మ్యాప్ లొకేషన్ ఉంది', sx_silent: 'సైలెంట్ SOS — శబ్దం లేదు', sx_test_112: 'సాధన — 112 డయల్ చేయలేదు',
  src_button: 'SOS బటన్', src_shake: 'ఫోన్ ఊపడం', src_notification: 'నోటిఫికేషన్', src_widget: 'హోమ్-స్క్రీన్ విడ్జెట్', src_safewalk: 'SafeWalk చెక్-ఇన్ మిస్ అయింది', src_duress: 'డ్యూరెస్ PIN',
  tile_title: 'క్విక్ సెట్టింగ్స్ టైల్', tile_sub: 'పైనుండి లాగే ప్యానెల్ నుండి ఒక్క ట్యాప్ — యాప్ తెరవాల్సిన అవసరం లేదు', tile_how: 'టైల్ జోడించండి: పైనుండి కిందకు స్వైప్ → పెన్సిల్ → “HerSafety SOS”ను లాగి వదలండి',
  tile_notif: '“HerSafety is ready” నోటిఫికేషన్‌లో కూడా SOS బటన్ ఉంది (పవర్ బటన్ ×2 ఆన్‌లో ఉన్నప్పుడు).', fsi_allow: 'ఫుల్-స్క్రీన్ అలర్ట్‌లను అనుమతించండి',
  inv_tell: 'వారికి చెప్పండి', inv_msg: 'నేను మిమ్మల్ని HerSafetyలో నా సేఫ్టీ కాంటాక్ట్‌గా చేర్చాను. నా నుండి SOS వస్తే అందులో నా లైవ్ లొకేషన్ లింక్ ఉంటుంది — ముందు నాకు కాల్ చేయండి, తర్వాత 112 కి.',
  inv_privacy: 'HerSafety గోప్యత:', inv_preview_t: 'వారికి ఏమి అందుతుంది', inv_example: 'ఉదాహరణ (EXAMPLE)',
  inv_preview_note: 'ఇంటర్నెట్ ఉంటే, “నేను సురక్షితం” నొక్కే వరకు మిమ్మల్ని అనుసరించే లైవ్ మ్యాప్‌గా లింక్ ఉంటుంది.',
  a11y_call: '{name}కి కాల్ చేయండి', a11y_remove: '{name}ను తొలగించండి',
  ob_trig_title: 'SOS ఎలా ప్రారంభమవుతుంది', ob_trig_sub: 'సహాయం పిలవడానికి మూడు మార్గాలు. SOS ట్యాబ్‌లో ఎప్పుడైనా మార్చుకోవచ్చు.', ob_trig_later: 'తర్వాత సెట్ చేస్తాను',
}

export const EXTRA5 = { en: enExtra5, hi, mr, ta, bn, te }
