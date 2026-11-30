// The five letters Likhwa Do can write.
// Officer, office, documents and routes come ONLY from this table, never from the AI.
// Values are samples (UP / Maharashtra / WB examples) and must be verified per state.
// Latin keywords match whole words (prefix); Indic keywords match anywhere in the text.

export const MONTHS = {
  en: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
  hi: ['जनवरी', 'फ़रवरी', 'मार्च', 'अप्रैल', 'मई', 'जून', 'जुलाई', 'अगस्त', 'सितंबर', 'अक्टूबर', 'नवंबर', 'दिसंबर'],
}

export const TYPES = [
  {
    id: 'pension',
    keywords: ['pension', 'widow', 'vidhwa', 'पेंशन', 'पेन्शन', 'पेंसन', 'विधवा', 'वृद्धावस्था', 'निवृत्तिवेतन', 'ஓய்வூதிய', 'விதவை', 'பென்ஷன்', 'পেনশন', 'ভাতা', 'বিধবা'],
    label: { hi: 'पेंशन रुकना', en: 'pension stopped', mr: 'पेन्शन बंद', ta: 'ஓய்வூதியம் நின்றது', bn: 'পেনশন বন্ধ' },
    summary: { hi: 'आपकी पेंशन रुक गई है', en: 'your pension has stopped', mr: 'तुमची पेन्शन बंद झाली आहे', ta: 'உங்கள் ஓய்வூதியம் நின்றுவிட்டது', bn: 'আপনার পেনশন বন্ধ হয়ে গেছে' },
    ask: { hi: 'पेंशन किस महीने से नहीं आई है?', en: 'Since which month has the pension not come?', mr: 'पेन्शन कोणत्या महिन्यापासून आली नाही?', ta: 'எந்த மாதத்திலிருந்து ஓய்வூதியம் வரவில்லை?', bn: 'কোন মাস থেকে পেনশন আসেনি?' },
    idLabel: { hi: 'पेंशन नंबर / PPO नंबर', en: 'pension number / PPO number', mr: 'पेन्शन नंबर', ta: 'ஓய்வூதிய எண்', bn: 'পেনশন নম্বর' },
    officer: { hi: 'खंड विकास अधिकारी', en: 'The Block Development Officer' },
    officeLetter: { hi: 'खंड विकास कार्यालय', en: 'Block Development Office' },
    office: { hi: 'खंड विकास कार्यालय (BDO ऑफ़िस)', en: 'Block Development Office (BDO office)', mr: 'पंचायत समिती कार्यालय (गट विकास अधिकारी)', ta: 'வட்டார வளர்ச்சி அலுவலகம் (BDO)', bn: 'ব্লক উন্নয়ন অফিস (BDO অফিস)' },
    subject: { hi: 'रुकी हुई पेंशन पुनः चालू करने हेतु प्रार्थना पत्र', en: 'Application to restart my stopped pension' },
    problem: {
      hi: (m) => (m == null ? 'मेरी पेंशन मेरे बैंक खाते में आना बंद हो गई है।' : `मेरी पेंशन ${MONTHS.hi[m]} माह से मेरे बैंक खाते में नहीं आई है।`),
      en: (m) => (m == null ? 'My pension has stopped coming to my bank account.' : `My pension has not been credited to my bank account since ${MONTHS.en[m]}.`),
    },
    request: {
      hi: () => 'अतः आपसे निवेदन है कि मेरी पेंशन रुकने के कारण की जाँच कराकर उसे पुनः चालू करवाने तथा बकाया राशि दिलवाने की कृपा करें।',
      en: () => 'I request you to look into why my pension stopped, restart it and release the pending amount.',
    },
    docs: [
      { hi: 'बैंक पासबुक', en: 'bank passbook', mr: 'बँक पासबुक', ta: 'வங்கி பாஸ்புக்', bn: 'ব্যাংক পাসবই' },
      { hi: 'आधार कार्ड', en: 'Aadhaar card', mr: 'आधार कार्ड', ta: 'ஆதார் அட்டை', bn: 'আধার কার্ড' },
      { hi: 'पेंशन स्वीकृति पत्र की कॉपी', en: 'copy of the pension sanction letter', mr: 'पेन्शन मंजुरी पत्राची प्रत', ta: 'ஓய்வூதிய அனுமதிக் கடித நகல்', bn: 'পেনশন মঞ্জুরি পত্রের কপি' },
      { hi: 'पति का मृत्यु प्रमाण पत्र (विधवा पेंशन हो तो)', en: "husband's death certificate (for widow pension)", mr: 'पतीचे मृत्यू प्रमाणपत्र (विधवा पेन्शन असल्यास)', ta: 'கணவரின் இறப்புச் சான்றிதழ் (விதவை ஓய்வூதியம் என்றால்)', bn: 'স্বামীর মৃত্যু সার্টিফিকেট (বিধবা ভাতা হলে)' },
    ],
    note: null,
    escalation: { hi: '30 दिन में सुनवाई न हो तो: ज़िला समाज कल्याण अधिकारी, फिर SDM।', en: 'No action in 30 days: District Social Welfare Officer, then the SDM.' },
  },
  {
    id: 'ration',
    keywords: ['ration', 'राशन', 'रेशन', 'शिधापत्रिका', 'ரேஷன்', 'ரேசன்', 'குடும்ப அட்டை', 'রেশন'],
    label: { hi: 'राशन कार्ड सुधार', en: 'ration card correction', mr: 'रेशन कार्ड दुरुस्ती', ta: 'ரேஷன் கார்டு திருத்தம்', bn: 'রেশন কার্ড সংশোধন' },
    summary: { hi: 'आपके राशन कार्ड में कुछ गलत लिखा है', en: 'something is wrong in your ration card', mr: 'तुमच्या रेशन कार्डमध्ये काहीतरी चुकीचे आहे', ta: 'உங்கள் ரேஷன் கார்டில் ஏதோ தவறாக உள்ளது', bn: 'আপনার রেশন কার্ডে কিছু ভুল লেখা আছে' },
    ask: { hi: 'कार्ड में क्या गलत लिखा है, और सही क्या होना चाहिए?', en: 'What is wrong on the card, and what should it say?', mr: 'कार्डवर काय चुकीचे आहे, आणि बरोबर काय हवे?', ta: 'கார்டில் என்ன தவறாக உள்ளது, சரியானது என்ன?', bn: 'কার্ডে কী ভুল লেখা আছে, আর সঠিক কী হবে?' },
    idLabel: { hi: 'राशन कार्ड नंबर', en: 'ration card number', mr: 'रेशन कार्ड नंबर', ta: 'ரேஷன் கார்டு எண்', bn: 'রেশন কার্ড নম্বর' },
    officer: { hi: 'पूर्ति निरीक्षक', en: 'The Supply Inspector (Food & Civil Supplies)' },
    officeLetter: { hi: 'पूर्ति कार्यालय', en: 'Supply Office' },
    office: { hi: 'तहसील या ब्लॉक का पूर्ति कार्यालय', en: 'the supply office at your tehsil or block', mr: 'तहसील कार्यालयातील पुरवठा विभाग', ta: 'வட்ட வழங்கல் அலுவலகம்', bn: 'ব্লক বা মহকুমার খাদ্য ও সরবরাহ অফিস' },
    subject: { hi: 'राशन कार्ड में विवरण सुधार हेतु प्रार्थना पत्र', en: 'Application for correction of details in my ration card' },
    problem: {
      hi: () => 'मेरे राशन कार्ड में विवरण गलत दर्ज है।',
      en: () => 'Some details in my ration card are recorded wrongly.',
    },
    request: {
      hi: () => 'अतः आपसे निवेदन है कि जाँच कर मेरे राशन कार्ड में सही विवरण दर्ज करने की कृपा करें।',
      en: () => 'I request you to verify and correct the details in my ration card.',
    },
    docs: [
      { hi: 'राशन कार्ड', en: 'ration card', mr: 'रेशन कार्ड', ta: 'ரேஷன் கார்டு', bn: 'রেশন কার্ড' },
      { hi: 'परिवार के सभी सदस्यों के आधार', en: 'Aadhaar of all family members', mr: 'कुटुंबातील सर्वांचे आधार', ta: 'குடும்ப உறுப்பினர்கள் அனைவரின் ஆதார்', bn: 'পরিবারের সবার আধার' },
      { hi: 'सही जानकारी का प्रमाण (जैसे जन्म प्रमाण पत्र)', en: 'proof of the correct detail (e.g. birth certificate)', mr: 'बरोबर माहितीचा पुरावा (उदा. जन्म दाखला)', ta: 'சரியான விவரத்துக்கான சான்று (எ.கா. பிறப்புச் சான்றிதழ்)', bn: 'সঠিক তথ্যের প্রমাণ (যেমন জন্ম সার্টিফিকেট)' },
    ],
    // Research: most states use a prescribed form (e.g. Form V-R), so the letter goes with it.
    note: {
      hi: 'कई राज्यों में इसके लिए तय फ़ॉर्म भरना होता है। फ़ॉर्म दफ़्तर से लीजिए और यह पत्र उसके साथ लगाइए।',
      en: 'Many states need a set form for this. Get the form at the office and attach this letter to it.',
      mr: 'अनेक राज्यांत यासाठी ठरलेला फॉर्म भरावा लागतो. फॉर्म कार्यालयातून घ्या आणि हा अर्ज सोबत जोडा.',
      ta: 'பல மாநிலங்களில் இதற்கு ஒரு தனிப் படிவம் உண்டு. அலுவலகத்தில் படிவம் வாங்கி, இந்தக் கடிதத்தை அதனுடன் இணையுங்கள்.',
      bn: 'অনেক রাজ্যে এর জন্য নির্দিষ্ট ফর্ম লাগে। অফিস থেকে ফর্ম নিয়ে এই চিঠিটা সঙ্গে জুড়ে দিন।',
    },
    escalation: { hi: 'सुनवाई न हो तो: ज़िला पूर्ति अधिकारी।', en: 'No action: District Supply Officer.' },
  },
  {
    id: 'electricity',
    keywords: ['electricity', 'bijli', 'meter', 'बिजली', 'मीटर', 'लाइट', 'वीज', 'महावितरण', 'மின்', 'கரண்ட்', 'மீட்டர்', 'বিদ্যুৎ', 'কারেন্ট', 'মিটার', 'ইলেকট্রিক'],
    label: { hi: 'गलत बिजली बिल', en: 'wrong electricity bill', mr: 'चुकीचे वीज बिल', ta: 'தவறான மின் கட்டணம்', bn: 'ভুল বিদ্যুৎ বিল' },
    summary: { hi: 'आपका बिजली बिल गलत और बहुत ज़्यादा आया है', en: 'your electricity bill is wrong and too high', mr: 'तुमचे वीज बिल चुकीचे आणि खूप जास्त आले आहे', ta: 'உங்கள் மின் கட்டணம் தவறாக, மிக அதிகமாக வந்துள்ளது', bn: 'আপনার বিদ্যুৎ বিল ভুল আর অনেক বেশি এসেছে' },
    ask: { hi: 'किस महीने का बिल गलत है, और कितने रुपये का आया है?', en: "Which month's bill is wrong, and how much did it come to?", mr: 'कोणत्या महिन्याचे बिल चुकीचे आहे, आणि किती रुपयांचे आले?', ta: 'எந்த மாதக் கட்டணம் தவறு, எவ்வளவு ரூபாய் வந்தது?', bn: 'কোন মাসের বিল ভুল, আর কত টাকা এসেছে?' },
    idLabel: { hi: 'उपभोक्ता संख्या (बिल पर)', en: 'consumer number (on the bill)', mr: 'ग्राहक क्रमांक (बिलावर)', ta: 'மின் இணைப்பு எண்', bn: 'কনজিউমার নম্বর (বিলে)' },
    officer: { hi: 'उपखंड अधिकारी (SDO), विद्युत वितरण', en: 'The Sub-Divisional Officer (Electricity Distribution)' },
    officeLetter: { hi: 'विद्युत वितरण उपखंड कार्यालय', en: 'Electricity Distribution Sub-Division Office' },
    office: { hi: 'बिजली विभाग का उपखंड कार्यालय', en: 'the electricity sub-division office', mr: 'महावितरण उपविभाग कार्यालय', ta: 'மின்வாரிய உதவிப் பொறியாளர் அலுவலகம்', bn: 'বিদ্যুৎ দপ্তরের সাব-ডিভিশন অফিস' },
    subject: { hi: 'गलत बिजली बिल को सही करने हेतु प्रार्थना पत्र', en: 'Application to correct my wrong electricity bill' },
    problem: {
      hi: (m) => `${m == null ? 'मेरा' : `${MONTHS.hi[m]} माह का मेरा`} बिजली बिल मेरी वास्तविक खपत से बहुत अधिक आया है।`,
      en: (m) => `My electricity bill${m == null ? '' : ` for ${MONTHS.en[m]}`} is much higher than my actual use.`,
    },
    request: {
      hi: () => 'अतः आपसे निवेदन है कि मीटर की जाँच कराकर मेरा बिल सही करने की कृपा करें तथा बिल सही होने तक वसूली रोकी जाए।',
      en: () => 'I request you to get my meter checked, correct the bill, and hold recovery until it is corrected.',
    },
    docs: [
      { hi: 'गलत बिल', en: 'the wrong bill', mr: 'चुकीचे बिल', ta: 'தவறான கட்டண ரசீது', bn: 'ভুল বিলটা' },
      { hi: 'पिछले 3 बिल', en: 'last 3 bills', mr: 'मागील 3 बिले', ta: 'கடைசி 3 கட்டண ரசீதுகள்', bn: 'আগের ৩টে বিল' },
      { hi: 'मीटर की फ़ोटो', en: 'photo of the meter reading', mr: 'मीटरचा फोटो', ta: 'மீட்டர் புகைப்படம்', bn: 'মিটারের ছবি' },
      { hi: 'पहचान पत्र', en: 'ID proof', mr: 'ओळखपत्र', ta: 'அடையாள அட்டை', bn: 'পরিচয়পত্র' },
    ],
    note: null,
    escalation: { hi: '30 दिन में न सुधरे तो: उपभोक्ता शिकायत निवारण फ़ोरम (CGRF), फिर विद्युत लोकपाल।', en: 'Not fixed in 30 days: Consumer Grievance Redressal Forum (CGRF), then the Electricity Ombudsman.' },
  },
  {
    id: 'bank',
    keywords: ['bank', 'account', 'frozen', 'freeze', 'बैंक', 'बँक', 'खाता', 'खाते', 'फ्रीज', 'வங்கி', 'கணக்கு', 'ব্যাংক', 'ব্যাঙ্ক', 'অ্যাকাউন্ট'],
    label: { hi: 'बैंक खाते की समस्या', en: 'bank account problem', mr: 'बँक खात्याची अडचण', ta: 'வங்கிக் கணக்குப் பிரச்சினை', bn: 'ব্যাংক অ্যাকাউন্টের সমস্যা' },
    summary: { hi: 'आपका बैंक खाता बंद या फ्रीज़ हो गया है', en: 'your bank account is blocked or frozen', mr: 'तुमचे बँक खाते बंद किंवा गोठवले गेले आहे', ta: 'உங்கள் வங்கிக் கணக்கு முடக்கப்பட்டுள்ளது', bn: 'আপনার ব্যাংক অ্যাকাউন্ট বন্ধ বা ফ্রিজ হয়ে গেছে' },
    ask: { hi: 'खाता कब से बंद है, और बैंक ने कोई कारण बताया?', en: 'Since when is the account frozen, and did the bank tell you why?', mr: 'खाते कधीपासून बंद आहे, आणि बँकेने काही कारण सांगितले का?', ta: 'கணக்கு எப்போதிலிருந்து முடக்கப்பட்டுள்ளது, வங்கி காரணம் சொன்னதா?', bn: 'অ্যাকাউন্ট কবে থেকে বন্ধ, আর ব্যাংক কোনো কারণ বলেছে?' },
    askOffice: { hi: 'आपका खाता किस बैंक की किस शाखा में है?', en: 'Which bank and branch is your account in?', mr: 'तुमचे खाते कोणत्या बँकेच्या कोणत्या शाखेत आहे?', ta: 'உங்கள் கணக்கு எந்த வங்கியின் எந்தக் கிளையில் உள்ளது?', bn: 'আপনার অ্যাকাউন্ট কোন ব্যাংকের কোন শাখায়?' },
    idLabel: { hi: 'खाता नंबर', en: 'account number', mr: 'खाते क्रमांक', ta: 'வங்கிக் கணக்கு எண்', bn: 'অ্যাকাউন্ট নম্বর' },
    officer: { hi: 'शाखा प्रबंधक', en: 'The Branch Manager' },
    officeLetter: { hi: 'बैंक शाखा: __________', en: 'Bank branch: __________' },
    office: { hi: 'आपकी बैंक शाखा', en: 'your bank branch', mr: 'तुमची बँक शाखा', ta: 'உங்கள் வங்கிக் கிளை', bn: 'আপনার ব্যাংকের শাখা' },
    subject: { hi: 'बैंक खाते पर लगी रोक हटाने हेतु प्रार्थना पत्र', en: 'Application to remove the freeze on my bank account' },
    problem: {
      hi: (m, g) => `मेरे बैंक खाते पर ${m == null ? '' : `${MONTHS.hi[m]} माह से `}रोक लगी है, जिससे मैं अपने ही पैसे नहीं निकाल ${g('पा रहा', 'पा रही', 'पा रहा/रही')} हूँ।`,
      en: (m) => `My bank account has been frozen${m == null ? '' : ` since ${MONTHS.en[m]}`} and I cannot withdraw my own money.`,
    },
    request: {
      hi: () => 'अतः आपसे निवेदन है कि खाते पर रोक का कारण लिखित में बताएँ और आवश्यक कागज़ लेकर खाता पुनः चालू करने की कृपा करें।',
      en: () => 'I request you to tell me in writing why the account was frozen and to reactivate it after taking the required documents.',
    },
    docs: [
      { hi: 'पासबुक', en: 'passbook', mr: 'पासबुक', ta: 'பாஸ்புக்', bn: 'পাসবই' },
      { hi: 'आधार कार्ड', en: 'Aadhaar card', mr: 'आधार कार्ड', ta: 'ஆதார் அட்டை', bn: 'আধার কার্ড' },
      { hi: 'पैन कार्ड (हो तो)', en: 'PAN card (if any)', mr: 'पॅन कार्ड (असल्यास)', ta: 'பான் கார்டு (இருந்தால்)', bn: 'প্যান কার্ড (থাকলে)' },
      { hi: 'बैंक का कोई मैसेज या पत्र', en: 'any SMS or letter from the bank', mr: 'बँकेचा कोणताही मेसेज किंवा पत्र', ta: 'வங்கியிலிருந்து வந்த செய்தி அல்லது கடிதம்', bn: 'ব্যাংকের কোনো মেসেজ বা চিঠি' },
    ],
    note: null,
    escalation: { hi: '30 दिन में जवाब न मिले तो: RBI लोकपाल (RB-IOS 2026) — cms.rbi.org.in या डाक से RBI CRPC, चंडीगढ़।', en: 'No reply in 30 days: RBI Ombudsman (RB-IOS 2026) at cms.rbi.org.in, or by post to RBI CRPC, Chandigarh.' },
  },
  {
    id: 'school',
    keywords: ['school', 'certificate', 'tc', 'स्कूल', 'विद्यालय', 'शाळा', 'प्रमाण पत्र', 'प्रमाणपत्र', 'दाखला', 'टीसी', 'பள்ளி', 'சான்றிதழ்', 'স্কুল', 'বিদ্যালয়', 'সার্টিফিকেট', 'শংসাপত্র'],
    label: { hi: 'स्कूल प्रमाण पत्र', en: 'school certificate', mr: 'शाळेचा दाखला', ta: 'பள்ளிச் சான்றிதழ்', bn: 'স্কুলের সার্টিফিকেট' },
    summary: { hi: 'आपको स्कूल का प्रमाण पत्र चाहिए', en: 'you need a school certificate', mr: 'तुम्हाला शाळेचा दाखला हवा आहे', ta: 'உங்களுக்குப் பள்ளிச் சான்றிதழ் வேண்டும்', bn: 'আপনার স্কুলের সার্টিফিকেট দরকার' },
    ask: { hi: 'बच्चे का नाम और कक्षा क्या है, और कौन-सा प्रमाण पत्र चाहिए?', en: "What is the student's name and class, and which certificate is needed?", mr: 'मुलाचे नाव आणि इयत्ता काय, आणि कोणता दाखला हवा?', ta: 'மாணவரின் பெயர், வகுப்பு என்ன, எந்தச் சான்றிதழ் வேண்டும்?', bn: 'ছাত্রের নাম আর ক্লাস কী, আর কোন সার্টিফিকেট লাগবে?' },
    askOffice: { hi: 'स्कूल का नाम क्या है?', en: 'What is the name of the school?', mr: 'शाळेचे नाव काय आहे?', ta: 'பள்ளியின் பெயர் என்ன?', bn: 'স্কুলের নাম কী?' },
    idLabel: { hi: 'प्रवेश संख्या / रोल नंबर', en: 'admission or roll number', mr: 'प्रवेश क्रमांक', ta: 'சேர்க்கை எண்', bn: 'ভর্তি নম্বর' },
    officer: { hi: 'प्रधानाचार्य', en: 'The Principal' },
    officeLetter: { hi: 'विद्यालय: __________', en: 'School: __________' },
    office: { hi: 'स्कूल का दफ़्तर', en: 'the school office', mr: 'शाळेचे कार्यालय', ta: 'பள்ளி அலுவலகம்', bn: 'স্কুলের অফিস' },
    subject: { hi: 'विद्यालय प्रमाण पत्र जारी करने हेतु प्रार्थना पत्र', en: 'Application for issue of school certificate' },
    problem: {
      hi: () => 'मुझे अपने बच्चे का विद्यालय प्रमाण पत्र (स्थानांतरण / चरित्र प्रमाण पत्र) चाहिए।',
      en: () => "I need my child's school certificate (transfer / character certificate).",
    },
    request: {
      hi: () => 'अतः आपसे निवेदन है कि प्रमाण पत्र शीघ्र जारी करने की कृपा करें।',
      en: () => 'I request you to issue the certificate at the earliest.',
    },
    docs: [
      { hi: 'माता/पिता का आधार', en: "parent's Aadhaar", mr: 'पालकांचे आधार', ta: 'பெற்றோரின் ஆதார்', bn: 'বাবা/মায়ের আধার' },
      { hi: 'बच्चे का पहचान पत्र या प्रवेश पर्ची', en: "student's ID card or admission slip", mr: 'मुलाचे ओळखपत्र किंवा प्रवेश पावती', ta: 'மாணவரின் அடையாள அட்டை அல்லது சேர்க்கை ரசீது', bn: 'ছাত্রের পরিচয়পত্র বা ভর্তির রসিদ' },
      { hi: 'फ़ीस की रसीद (बकाया न हो)', en: 'fee receipt (dues must be cleared)', mr: 'फी पावती (थकबाकी नसावी)', ta: 'கட்டண ரசீது (நிலுவை இருக்கக்கூடாது)', bn: 'ফি-র রসিদ (বকেয়া থাকা চলবে না)' },
    ],
    note: null,
    escalation: { hi: 'मना करें तो: खंड/ज़िला शिक्षा अधिकारी।', en: 'If refused: Block or District Education Officer.' },
  },
]

export const typeById = (id) => TYPES.find((t) => t.id === id) || null
