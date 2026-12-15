// City Packs: the only knowledge Sakha answers from.
// Facts: conservative and widely documented, each tagged with a provenance label and an official source.
// Timings and fees are indicative (verify on the official site). Crowd, prices and facilities are SAMPLE data.
// l = label: history | scripture | belief.  t = English, h = Hindi, s = source key.

export const SOURCES = {
  upt: { title: 'UP Tourism', url: 'https://uptourism.gov.in' },
  mat: { title: 'District Mathura (NIC)', url: 'https://mathura.nic.in' },
  lko: { title: 'District Lucknow (NIC)', url: 'https://lucknow.nic.in' },
  agr: { title: 'District Agra (NIC)', url: 'https://agra.nic.in' },
  vns: { title: 'District Varanasi (NIC)', url: 'https://varanasi.nic.in' },
  ayd: { title: 'District Ayodhya (NIC)', url: 'https://ayodhya.nic.in' },
  prj: { title: 'District Prayagraj (NIC)', url: 'https://prayagraj.nic.in' },
  asi: { title: 'Archaeological Survey of India', url: 'https://asi.nic.in' },
  whc: { title: 'UNESCO World Heritage Centre', url: 'https://whc.unesco.org' },
  ich: { title: 'UNESCO Intangible Cultural Heritage', url: 'https://ich.unesco.org' },
  kvt: { title: 'Shri Kashi Vishwanath Temple Trust', url: 'https://shrikashivishwanath.org' },
  dept: { title: 'UP Tourism Dept (verified answer)', url: 'https://uptourism.gov.in' },
}

const P = (id, name, nameHi, lat, lng, o, chunks) => ({ id, name, nameHi, lat, lng, ...o, chunks })
const C = (l, s, t, h) => ({ l, s, t, h })

export const PACKS = {
  'mathura-vrindavan': {
    name: 'Mathura–Vrindavan', nameHi: 'मथुरा–वृंदावन', center: [77.685, 27.54], zoom: 10.6,
    river: 'Yamuna', festivals: ['holi', 'janmashtami'],
    pois: [
      P('janmasthan', 'Shri Krishna Janmasthan', 'श्री कृष्ण जन्मस्थान', 27.5045, 77.6697,
        { aka: ["Krishna Janmabhoomi","जन्मभूमि"], kind: 'temple', timings: '5:00–12:00, 16:00–21:30', fee: 'Free', stepFree: true, peak: [8, 18], hours: 3 }, [
        C('scripture', 'mat', 'In Hindu tradition this site is revered as the birthplace of Lord Krishna, where he was born in the prison of King Kansa.', 'हिंदू परंपरा में यह स्थान भगवान श्रीकृष्ण का जन्मस्थान माना जाता है, जहाँ राजा कंस के कारागार में उनका जन्म हुआ।'),
        C('history', 'upt', 'The complex includes the Keshav Dev temple and the Garbh Griha shrine. Phones and bags are usually not allowed inside, so use the cloakroom.', 'परिसर में केशव देव मंदिर और गर्भगृह हैं। अंदर फ़ोन और बैग आमतौर पर नहीं ले जा सकते, क्लोकरूम का उपयोग करें।')]),
      P('dwarkadhish', 'Dwarkadhish Temple', 'द्वारकाधीश मंदिर', 27.5076, 77.6862,
        { kind: 'temple', timings: '6:30–10:30, 16:00–19:00', fee: 'Free', stepFree: false, peak: [9, 18], hours: 1 }, [
        C('history', 'upt', 'Dwarkadhish Temple in Mathura was built in 1814 by Seth Gokul Das Parikh. It is known for its Jhoola (swing) celebrations in the month of Shravan.', 'मथुरा का द्वारकाधीश मंदिर 1814 में सेठ गोकुल दास पारिख ने बनवाया। श्रावण मास के झूला उत्सव के लिए यह प्रसिद्ध है।')]),
      P('vishram', 'Vishram Ghat', 'विश्राम घाट', 27.5098, 77.6871,
        { kind: 'ghat', timings: 'Open; Yamuna aarti at dusk', fee: 'Free', stepFree: false, peak: [18, 19], hours: 1 }, [
        C('belief', 'mat', "Local belief holds that Lord Krishna rested here after defeating Kansa, which is how the ghat got its name, 'Vishram' meaning rest.", 'मान्यता है कि कंस वध के बाद श्रीकृष्ण ने यहाँ विश्राम किया, इसलिए इसका नाम विश्राम घाट पड़ा।'),
        C('history', 'upt', 'The evening Yamuna aarti at Vishram Ghat is one of the most visited rituals in Mathura.', 'विश्राम घाट की संध्या यमुना आरती मथुरा के सबसे लोकप्रिय अनुष्ठानों में है।')]),
      P('museum', 'Government Museum Mathura', 'राजकीय संग्रहालय मथुरा', 27.4924, 77.6737,
        { kind: 'museum', timings: '10:30–16:30, closed Mon', fee: 'Nominal ticket', stepFree: true, peak: [12, 13], hours: 2 }, [
        C('history', 'upt', 'The Government Museum Mathura was founded in 1874 by F. S. Growse. It is famous for sculptures of the Mathura school of art from the Kushan and Gupta periods.', 'राजकीय संग्रहालय मथुरा की स्थापना 1874 में एफ. एस. ग्राउस ने की। यह कुषाण और गुप्त काल की मथुरा कला शैली की मूर्तियों के लिए प्रसिद्ध है।')]),
      P('bankebihari', 'Banke Bihari Temple', 'बांके बिहारी मंदिर', 27.5806, 77.7001,
        { aka: ["Bihari ji","बिहारी जी"], kind: 'temple', timings: '7:45–12:00, 17:30–21:30 (varies by season)', fee: 'Free', stepFree: false, peak: [9, 19], hours: 1.5 }, [
        C('history', 'upt', 'The present Banke Bihari Temple in Vrindavan was built in 1864. The temple is famous for its very large crowds, especially on weekends and festivals.', 'वृंदावन का वर्तमान बांके बिहारी मंदिर 1864 में बना। यहाँ, खासकर सप्ताहांत और त्योहारों पर, बहुत भीड़ होती है।'),
        C('scripture', 'mat', 'By tradition the deity was revealed to the saint-musician Swami Haridas. During darshan a curtain is drawn in front of the deity every few moments.', 'परंपरा के अनुसार विग्रह संत-संगीतज्ञ स्वामी हरिदास को प्रकट हुआ। दर्शन के समय हर कुछ क्षणों में पर्दा डाला जाता है।')]),
      P('premmandir', 'Prem Mandir', 'प्रेम मंदिर', 27.5712, 77.6716,
        { kind: 'temple', timings: '8:30–12:00, 16:30–20:30', fee: 'Free', stepFree: true, peak: [19, 20], hours: 1.5 }, [
        C('history', 'upt', 'Prem Mandir in Vrindavan was inaugurated in 2012 by Jagadguru Kripalu Parishat. It is built of white Italian marble and is known for its evening light show.', 'वृंदावन का प्रेम मंदिर 2012 में जगद्गुरु कृपालु परिषत् द्वारा लोकार्पित हुआ। यह सफ़ेद इतालवी संगमरमर से बना है और शाम के लाइट शो के लिए प्रसिद्ध है।')]),
      P('iskcon', 'ISKCON Vrindavan', 'इस्कॉन वृंदावन', 27.5719, 77.6789,
        { kind: 'temple', timings: '4:30–13:00, 16:30–20:45', fee: 'Free', stepFree: true, peak: [18, 19], hours: 1 }, [
        C('history', 'upt', 'The Krishna Balaram Mandir of ISKCON in Vrindavan opened in 1975. It was founded by A. C. Bhaktivedanta Swami Prabhupada.', 'वृंदावन का इस्कॉन कृष्ण बलराम मंदिर 1975 में खुला। इसकी स्थापना ए. सी. भक्तिवेदांत स्वामी प्रभुपाद ने की।')]),
      P('govinddev', 'Govind Dev Temple', 'गोविंद देव मंदिर', 27.5825, 77.6986,
        { kind: 'monument', timings: 'Sunrise–sunset', fee: 'Free', stepFree: false, peak: [10, 17], hours: 1 }, [
        C('history', 'asi', 'Govind Dev Temple in Vrindavan was built in 1590 by Raja Man Singh I of Amber, in red sandstone. It is protected by the Archaeological Survey of India.', 'वृंदावन का गोविंद देव मंदिर 1590 में आमेर के राजा मान सिंह प्रथम ने लाल बलुआ पत्थर से बनवाया। यह भारतीय पुरातत्व सर्वेक्षण द्वारा संरक्षित है।')]),
      P('nidhivan', 'Nidhivan', 'निधिवन', 27.5844, 77.6983,
        { kind: 'garden', timings: 'Daytime only; closed after evening aarti', fee: 'Free', stepFree: false, peak: [10, 17], hours: 0.75 }, [
        C('belief', 'mat', 'Local belief holds that Radha and Krishna perform the Raas Leela in Nidhivan every night, which is why the grove is closed to visitors after the evening aarti.', 'स्थानीय मान्यता है कि निधिवन में हर रात राधा-कृष्ण रास लीला करते हैं, इसलिए संध्या आरती के बाद यहाँ प्रवेश बंद हो जाता है।')]),
      P('govardhan', 'Govardhan Hill', 'गोवर्धन पर्वत', 27.4974, 77.4632,
        { kind: 'pilgrimage', timings: 'Open; parikrama any time', fee: 'Free', stepFree: false, peak: [7, 17], hours: 5 }, [
        C('scripture', 'mat', 'In the Bhagavata tradition, Lord Krishna lifted Govardhan Hill on his finger to shelter the people of Braj from torrential rain sent by Indra.', 'भागवत परंपरा में भगवान श्रीकृष्ण ने इंद्र की भारी वर्षा से ब्रजवासियों की रक्षा के लिए गोवर्धन पर्वत को अपनी उँगली पर उठाया।'),
        C('history', 'upt', 'Pilgrims walk the Govardhan parikrama, a circuit of about 21 km around the hill, often barefoot. It is busiest around Guru Purnima.', 'तीर्थयात्री पर्वत की लगभग 21 किमी की गोवर्धन परिक्रमा करते हैं, कई लोग नंगे पाँव। गुरु पूर्णिमा के आसपास सबसे अधिक भीड़ होती है।')]),
    ],
  },
  lucknow: {
    name: 'Lucknow', nameHi: 'लखनऊ', center: [80.935, 26.865], zoom: 12.4, river: 'Gomti', festivals: ['mahotsav'],
    pois: [
      P('baraimambara', 'Bara Imambara', 'बड़ा इमामबाड़ा', 26.8692, 80.9128,
        { aka: ["Bhool Bhulaiya","भूलभुलैया"], kind: 'monument', timings: '6:00–17:00', fee: 'Ticket (incl. Bhool Bhulaiya)', stepFree: false, peak: [11, 16], hours: 2 }, [
        C('history', 'lko', 'Bara Imambara was built in 1784 by Nawab Asaf-ud-Daula, partly as a famine-relief project that gave people work. Its upper floor holds the Bhool Bhulaiya, a famous maze of passages.', 'बड़ा इमामबाड़ा 1784 में नवाब आसफ़-उद-दौला ने बनवाया, आंशिक रूप से अकाल राहत के लिए ताकि लोगों को काम मिले। इसकी ऊपरी मंज़िल पर प्रसिद्ध भूलभुलैया है।'),
        C('history', 'upt', 'Its central hall is one of the largest arched halls in the world built without supporting beams.', 'इसका मुख्य हॉल बिना बीम के सहारे बने दुनिया के सबसे बड़े मेहराबदार हॉलों में से एक है।')]),
      P('chhotaimambara', 'Chhota Imambara', 'छोटा इमामबाड़ा', 26.8724, 80.9046,
        { kind: 'monument', timings: '6:00–17:00', fee: 'Ticket', stepFree: true, peak: [12, 17], hours: 1 }, [
        C('history', 'lko', 'Chhota Imambara, also called Imambara Hussainabad Mubarak, was built in 1838 by Nawab Muhammad Ali Shah.', 'छोटा इमामबाड़ा, जिसे इमामबाड़ा हुसैनाबाद मुबारक भी कहते हैं, 1838 में नवाब मुहम्मद अली शाह ने बनवाया।')]),
      P('rumidarwaza', 'Rumi Darwaza', 'रूमी दरवाज़ा', 26.8698, 80.9107,
        { kind: 'monument', timings: 'Open (outdoor gate)', fee: 'Free', stepFree: true, peak: [17, 18], hours: 0.5 }, [
        C('history', 'lko', 'Rumi Darwaza is a grand gateway built in 1784 under Nawab Asaf-ud-Daula. It has become a symbol of Lucknow.', 'रूमी दरवाज़ा 1784 में नवाब आसफ़-उद-दौला के समय बना एक भव्य द्वार है। यह लखनऊ की पहचान बन गया है।')]),
      P('residency', 'The Residency', 'रेज़िडेंसी', 26.8604, 80.9269,
        { kind: 'monument', timings: '7:00–17:00', fee: 'Ticket', stepFree: true, peak: [10, 16], hours: 1.5 }, [
        C('history', 'asi', 'The Residency was the scene of the long siege of Lucknow during the uprising of 1857. Its ruins are protected by the Archaeological Survey of India.', '1857 के विद्रोह के दौरान रेज़िडेंसी में लखनऊ की लंबी घेराबंदी हुई थी। इसके खंडहर भारतीय पुरातत्व सर्वेक्षण द्वारा संरक्षित हैं।')]),
      P('clocktower', 'Husainabad Clock Tower', 'हुसैनाबाद घंटाघर', 26.8726, 80.9055,
        { kind: 'monument', timings: 'Open (outdoor)', fee: 'Free', stepFree: true, peak: [18, 19], hours: 0.5 }, [
        C('history', 'lko', 'The Husainabad Clock Tower was completed in 1881 and is often described as one of the tallest clock towers in India.', 'हुसैनाबाद घंटाघर 1881 में बनकर तैयार हुआ और इसे भारत के सबसे ऊँचे घंटाघरों में गिना जाता है।')]),
      P('ambedkarpark', 'Ambedkar Memorial Park', 'आंबेडकर स्मारक पार्क', 26.858, 80.9765,
        { kind: 'garden', timings: '11:00–21:00 (indicative)', fee: 'Ticket', stepFree: true, peak: [18, 19], hours: 1.5 }, [
        C('history', 'lko', 'Ambedkar Memorial Park in Gomti Nagar, Lucknow, honours Dr B. R. Ambedkar and other social reformers. It is a large memorial built mostly of sandstone.', 'लखनऊ के गोमती नगर में आंबेडकर स्मारक पार्क डॉ. बी. आर. आंबेडकर और अन्य समाज सुधारकों को समर्पित है। यह मुख्यतः बलुआ पत्थर से बना एक विशाल स्मारक है।')]),
      P('hazratganj', 'Hazratganj', 'हज़रतगंज', 26.8505, 80.9461,
        { kind: 'market', timings: 'Shops ~11:00–21:00', fee: 'Free', stepFree: true, peak: [19, 20], hours: 2 }, [
        C('history', 'lko', "Hazratganj is Lucknow's best-known shopping street. Visitors come here for Chikankari embroidery, Lucknow's famous craft, and for Awadhi food.", 'हज़रतगंज लखनऊ का सबसे प्रसिद्ध बाज़ार है। यहाँ लोग लखनऊ की प्रसिद्ध चिकनकारी और अवधी खाने के लिए आते हैं।')]),
    ],
  },
  agra: {
    name: 'Agra', nameHi: 'आगरा', center: [78.03, 27.18], zoom: 12.6, river: 'Yamuna', festivals: ['tajmahotsav'],
    pois: [
      P('tajmahal', 'Taj Mahal', 'ताजमहल', 27.1751, 78.0421,
        { kind: 'monument', timings: 'Sunrise–sunset, closed Fri', fee: 'Ticket (ASI)', stepFree: true, peak: [9, 16], hours: 3 }, [
        C('history', 'whc', 'The Taj Mahal was built by the Mughal emperor Shah Jahan in memory of his wife Mumtaz Mahal. Work began around 1632 and the complex was completed around 1653.', 'ताजमहल मुग़ल बादशाह शाहजहाँ ने अपनी पत्नी मुमताज़ महल की याद में बनवाया। निर्माण लगभग 1632 में शुरू हुआ और परिसर लगभग 1653 में पूरा हुआ।'),
        C('history', 'asi', 'It was inscribed as a UNESCO World Heritage Site in 1983. The monument is closed on Fridays, when the mosque inside the complex is open for prayers only.', '1983 में इसे यूनेस्को विश्व धरोहर स्थल घोषित किया गया। शुक्रवार को स्मारक बंद रहता है, उस दिन परिसर की मस्जिद में केवल नमाज़ होती है।')]),
      P('agrafort', 'Agra Fort', 'आगरा का किला', 27.1795, 78.0211,
        { kind: 'monument', timings: 'Sunrise–sunset', fee: 'Ticket (ASI)', stepFree: false, peak: [10, 15], hours: 2 }, [
        C('history', 'whc', 'Agra Fort is a red sandstone fortress rebuilt by Emperor Akbar from 1565. It was inscribed as a UNESCO World Heritage Site in 1983.', 'आगरा का किला लाल बलुआ पत्थर का दुर्ग है जिसे बादशाह अकबर ने 1565 से पुनर्निर्मित कराया। 1983 में इसे यूनेस्को विश्व धरोहर स्थल घोषित किया गया।')]),
      P('itimad', "Itimad-ud-Daulah's Tomb", 'एतमाद-उद-दौला का मकबरा', 27.1929, 78.0313,
        { aka: ["Baby Taj","बेबी ताज","Itmad"], kind: 'monument', timings: 'Sunrise–sunset', fee: 'Ticket (ASI)', stepFree: true, peak: [11, 15], hours: 1 }, [
        C('history', 'asi', "Itimad-ud-Daulah's Tomb was built between 1622 and 1628 by Empress Nur Jahan for her father, Mirza Ghiyas Beg. Its fine marble inlay work has earned it the nickname 'Baby Taj'.", 'एतमाद-उद-दौला का मकबरा 1622 से 1628 के बीच महारानी नूरजहाँ ने अपने पिता मिर्ज़ा ग़ियास बेग के लिए बनवाया। इसकी बारीक संगमरमर जड़ाई के कारण इसे "बेबी ताज" कहा जाता है।')]),
      P('mehtabbagh', 'Mehtab Bagh', 'मेहताब बाग़', 27.1806, 78.0425,
        { kind: 'garden', timings: 'Sunrise–sunset', fee: 'Ticket (ASI)', stepFree: true, peak: [17, 18], hours: 1 }, [
        C('history', 'asi', 'Mehtab Bagh is a Mughal garden on the north bank of the Yamuna, directly facing the Taj Mahal. It is a popular spot to view the Taj at sunset.', 'मेहताब बाग़ यमुना के उत्तरी तट पर ताजमहल के ठीक सामने एक मुग़ल बाग़ है। सूर्यास्त के समय ताज देखने के लिए यह लोकप्रिय स्थान है।')]),
      P('fatehpursikri', 'Fatehpur Sikri', 'फ़तेहपुर सीकरी', 27.0945, 77.6679,
        { kind: 'monument', timings: 'Sunrise–sunset', fee: 'Ticket (ASI)', stepFree: false, peak: [11, 15], hours: 3 }, [
        C('history', 'whc', 'Fatehpur Sikri was built by Emperor Akbar in the second half of the 16th century and served briefly as the Mughal capital. It was inscribed as a UNESCO World Heritage Site in 1986.', 'फ़तेहपुर सीकरी बादशाह अकबर ने 16वीं सदी के उत्तरार्ध में बनवाई और यह कुछ समय मुग़ल राजधानी रही। 1986 में इसे यूनेस्को विश्व धरोहर स्थल घोषित किया गया।'),
        C('history', 'asi', 'Its Buland Darwaza is one of the tallest gateways in the world.', 'इसका बुलंद दरवाज़ा दुनिया के सबसे ऊँचे प्रवेश द्वारों में से एक है।')]),
    ],
  },
  varanasi: {
    name: 'Varanasi', nameHi: 'वाराणसी', center: [83.01, 25.33], zoom: 12, river: 'Ganga', festivals: ['devdeepawali'],
    pois: [
      P('kashivishwanath', 'Kashi Vishwanath Temple', 'काशी विश्वनाथ मंदिर', 25.3109, 83.0107,
        { aka: ["Vishwanath","विश्वनाथ","Kashi"], kind: 'temple', timings: '3:00–23:00 (aarti times vary)', fee: 'Free (paid sugam darshan)', stepFree: true, peak: [6, 19], hours: 2 }, [
        C('scripture', 'kvt', 'Kashi Vishwanath is revered as one of the twelve Jyotirlingas of Lord Shiva.', 'काशी विश्वनाथ को भगवान शिव के बारह ज्योतिर्लिंगों में से एक माना जाता है।'),
        C('history', 'kvt', 'The present temple was built in 1780 by the Maratha queen Ahilyabai Holkar. The Shri Kashi Vishwanath Dham corridor, linking the temple to the Ganga ghats, was inaugurated in December 2021.', 'वर्तमान मंदिर 1780 में मराठा महारानी अहिल्याबाई होलकर ने बनवाया। मंदिर को गंगा घाटों से जोड़ने वाला श्री काशी विश्वनाथ धाम कॉरिडोर दिसंबर 2021 में लोकार्पित हुआ।')]),
      P('dashashwamedh', 'Dashashwamedh Ghat', 'दशाश्वमेध घाट', 25.3069, 83.0104,
        { kind: 'ghat', timings: 'Open; Ganga aarti after sunset', fee: 'Free', stepFree: false, peak: [18, 19], hours: 1.5 }, [
        C('scripture', 'vns', "By tradition, Lord Brahma performed the ten-horse sacrifice (Dash-Ashwamedh) here, which gives the ghat its name.", 'परंपरा के अनुसार भगवान ब्रह्मा ने यहाँ दस अश्वमेध यज्ञ किए, इसी से घाट का नाम पड़ा।'),
        C('history', 'upt', 'The grand Ganga aarti is held here every evening after sunset. Arrive early for a place on the steps or take a boat for the river view.', 'यहाँ हर शाम सूर्यास्त के बाद भव्य गंगा आरती होती है। सीढ़ियों पर जगह के लिए जल्दी पहुँचें या नदी से देखने के लिए नाव लें।')]),
      P('assighat', 'Assi Ghat', 'अस्सी घाट', 25.2887, 83.0067,
        { kind: 'ghat', timings: 'Open; morning aarti at dawn', fee: 'Free', stepFree: false, peak: [6, 18], hours: 1 }, [
        C('history', 'vns', 'Assi Ghat lies at the southern end of the main ghats, where the Assi stream meets the Ganga. It is known for its dawn aarti and music.', 'अस्सी घाट मुख्य घाटों के दक्षिणी छोर पर है, जहाँ अस्सी नदी गंगा से मिलती है। यह सुबह की आरती और संगीत के लिए जाना जाता है।')]),
      P('manikarnika', 'Manikarnika Ghat', 'मणिकर्णिका घाट', 25.3108, 83.0141,
        { kind: 'ghat', timings: 'Open 24 hours', fee: 'Free', stepFree: false, peak: [10, 17], hours: 0.5 }, [
        C('belief', 'vns', 'Manikarnika is the principal cremation ghat of Varanasi. Hindu belief holds that cremation here leads to moksha, liberation from rebirth. Please do not photograph cremations.', 'मणिकर्णिका वाराणसी का प्रमुख श्मशान घाट है। हिंदू मान्यता है कि यहाँ अंतिम संस्कार से मोक्ष मिलता है। कृपया दाह संस्कार की फ़ोटो न लें।')]),
      P('sarnath', 'Sarnath (Dhamek Stupa)', 'सारनाथ (धमेख स्तूप)', 25.3811, 83.0242,
        { aka: ["Dhamek","Sarnath Museum"], kind: 'monument', timings: 'Sunrise–sunset; museum closed Fri', fee: 'Ticket (ASI)', stepFree: true, peak: [11, 15], hours: 2.5 }, [
        C('history', 'asi', 'Sarnath is where Gautama Buddha gave his first sermon after attaining enlightenment. The Dhamek Stupa marks this sacred spot.', 'सारनाथ में गौतम बुद्ध ने ज्ञान प्राप्ति के बाद अपना पहला उपदेश दिया। धमेख स्तूप इसी पवित्र स्थान को चिह्नित करता है।'),
        C('history', 'asi', "The Lion Capital of Ashoka, found at Sarnath and now in the Sarnath Museum, was adopted as the State Emblem of India.", 'सारनाथ में मिला अशोक का सिंह शीर्ष, जो अब सारनाथ संग्रहालय में है, भारत का राजकीय प्रतीक चिह्न बना।')]),
    ],
  },
  ayodhya: {
    name: 'Ayodhya', nameHi: 'अयोध्या', center: [82.19, 26.8], zoom: 13.2, river: 'Saryu', festivals: ['deepotsav'],
    pois: [
      P('rammandir', 'Shri Ram Janmabhoomi Mandir', 'श्री राम जन्मभूमि मंदिर', 26.7956, 82.1943,
        { aka: ["Ram Mandir","राम मंदिर","Ram Lalla","रामलला","Ram temple"], kind: 'temple', timings: '6:30–21:30 (indicative; check trust site)', fee: 'Free', stepFree: true, peak: [9, 18], hours: 2.5 }, [
        C('scripture', 'ayd', 'In Hindu tradition Ayodhya is revered as the birthplace of Lord Ram.', 'हिंदू परंपरा में अयोध्या को भगवान श्रीराम की जन्मभूमि माना जाता है।'),
        C('history', 'ayd', 'The Pran Pratishtha (consecration) of Ram Lalla in the new Shri Ram Janmabhoomi Mandir took place on 22 January 2024. Phones and bags are not allowed inside; use the free lockers.', 'नए श्री राम जन्मभूमि मंदिर में रामलला की प्राण प्रतिष्ठा 22 जनवरी 2024 को हुई। अंदर फ़ोन और बैग ले जाने की अनुमति नहीं है; निःशुल्क लॉकर का उपयोग करें।')]),
      P('hanumangarhi', 'Hanuman Garhi', 'हनुमान गढ़ी', 26.7966, 82.2004,
        { kind: 'temple', timings: '5:00–22:00 (indicative)', fee: 'Free', stepFree: false, peak: [8, 18], hours: 1 }, [
        C('belief', 'ayd', 'Hanuman Garhi is a hilltop temple of Lord Hanuman, reached by a flight of steps. Pilgrims traditionally visit it before going to the Ram temple.', 'हनुमान गढ़ी भगवान हनुमान का ऊँचाई पर स्थित मंदिर है, जहाँ सीढ़ियों से पहुँचते हैं। परंपरागत रूप से श्रद्धालु राम मंदिर जाने से पहले यहाँ दर्शन करते हैं।')]),
      P('ramkipaidi', 'Ram ki Paidi', 'राम की पैड़ी', 26.8011, 82.198,
        { kind: 'ghat', timings: 'Open; evening aarti', fee: 'Free', stepFree: true, peak: [18, 19], hours: 1 }, [
        C('history', 'upt', 'Ram ki Paidi is a series of ghats on the Saryu river. It is the main venue of Deepotsav, when lakhs of diyas are lit on the eve of Diwali.', 'राम की पैड़ी सरयू नदी पर घाटों की श्रृंखला है। यह दीपोत्सव का मुख्य स्थल है, जब दीपावली की पूर्व संध्या पर लाखों दीये जलाए जाते हैं।')]),
      P('kanakbhawan', 'Kanak Bhawan', 'कनक भवन', 26.7974, 82.1975,
        { kind: 'temple', timings: '8:00–11:30, 16:30–21:30 (indicative)', fee: 'Free', stepFree: false, peak: [9, 19], hours: 0.75 }, [
        C('belief', 'ayd', 'By tradition, Kanak Bhawan was a palace gifted by Queen Kaikeyi to Sita after her marriage to Lord Ram. The temple enshrines Sita and Ram.', 'परंपरा के अनुसार कनक भवन वह महल है जो रानी कैकेयी ने विवाह के बाद सीता जी को भेंट किया था। मंदिर में सीता-राम विराजमान हैं।')]),
      P('guptarghat', 'Guptar Ghat', 'गुप्तार घाट', 26.8065, 82.1655,
        { kind: 'ghat', timings: 'Open', fee: 'Free', stepFree: false, peak: [17, 18], hours: 1 }, [
        C('belief', 'ayd', 'Local belief holds that Lord Ram took jal samadhi in the Saryu at Guptar Ghat. It is a quieter ghat, good for a calm evening walk.', 'स्थानीय मान्यता है कि भगवान राम ने गुप्तार घाट पर सरयू में जल समाधि ली। यह शांत घाट है, शाम की सैर के लिए अच्छा।')]),
    ],
  },
  prayagraj: {
    name: 'Prayagraj', nameHi: 'प्रयागराज', center: [81.86, 25.44], zoom: 12.4, river: 'Ganga · Yamuna', festivals: ['maghmela'],
    pois: [
      P('sangam', 'Triveni Sangam', 'त्रिवेणी संगम', 25.4246, 81.8851,
        { aka: ["Sangam","संगम"], kind: 'ghat', timings: 'Open; boats from Saraswati Ghat and Kila Ghat', fee: 'Boat fare', stepFree: false, peak: [7, 17], hours: 2 }, [
        C('history', 'prj', 'Triveni Sangam is the confluence of the Ganga and the Yamuna rivers.', 'त्रिवेणी संगम गंगा और यमुना नदियों का संगम है।'),
        C('scripture', 'prj', 'Hindu tradition holds that the mythical Saraswati river also joins here underground, making it a "triveni", a meeting of three rivers.', 'हिंदू परंपरा के अनुसार पौराणिक सरस्वती नदी भी यहाँ अदृश्य रूप से मिलती है, इसलिए इसे त्रिवेणी कहते हैं।'),
        C('history', 'ich', 'The Kumbh Mela, held here, was inscribed on UNESCO\'s list of Intangible Cultural Heritage of Humanity in 2017. The Maha Kumbh was held here in 2025.', 'यहाँ होने वाला कुंभ मेला 2017 में यूनेस्को की मानवता की अमूर्त सांस्कृतिक विरासत सूची में शामिल हुआ। 2025 में यहाँ महाकुंभ आयोजित हुआ।')]),
      P('allahabadfort', 'Allahabad Fort', 'इलाहाबाद का किला', 25.4304, 81.8758,
        { aka: ["Prayagraj Fort","Akshayavat","अक्षयवट"], kind: 'monument', timings: 'Limited access (Army area); Akshayavat open to pilgrims', fee: 'Free', stepFree: false, peak: [9, 15], hours: 1 }, [
        C('history', 'prj', 'Allahabad Fort was built by Emperor Akbar in 1583 near the confluence. Much of it is used by the Army, so public access is limited.', 'इलाहाबाद का किला बादशाह अकबर ने 1583 में संगम के पास बनवाया। इसका अधिकांश भाग सेना के उपयोग में है, इसलिए आम लोगों का प्रवेश सीमित है।'),
        C('belief', 'prj', 'The fort complex holds the Akshayavat, a sacred banyan tree that, by belief, is immortal.', 'किला परिसर में अक्षयवट है, एक पवित्र बरगद जिसे मान्यता के अनुसार अमर माना जाता है।')]),
      P('anandbhawan', 'Anand Bhawan', 'आनंद भवन', 25.4597, 81.8566,
        { kind: 'museum', timings: '9:30–17:00, closed Mon (indicative)', fee: 'Ticket', stepFree: false, peak: [11, 15], hours: 1.5 }, [
        C('history', 'prj', 'Anand Bhawan was the home of the Nehru family and is now a museum about the freedom struggle.', 'आनंद भवन नेहरू परिवार का निवास था और अब स्वतंत्रता संग्राम पर आधारित संग्रहालय है।')]),
      P('khusrobagh', 'Khusro Bagh', 'ख़ुसरो बाग़', 25.443, 81.8237,
        { kind: 'garden', timings: 'Sunrise–sunset', fee: 'Free', stepFree: true, peak: [16, 17], hours: 1 }, [
        C('history', 'prj', "Khusro Bagh is a walled Mughal garden holding the tombs of Prince Khusrau, the eldest son of Emperor Jahangir, his mother Shah Begum and his sister.", 'ख़ुसरो बाग़ एक चारदीवारी वाला मुग़ल बाग़ है, जिसमें बादशाह जहाँगीर के बड़े बेटे शहज़ादा ख़ुसरो, उनकी माँ शाह बेगम और उनकी बहन के मकबरे हैं।')]),
      P('azadpark', 'Chandra Shekhar Azad Park', 'चंद्रशेखर आज़ाद पार्क', 25.4561, 81.8605,
        { aka: ["Alfred Park","Company Bagh","Allahabad Museum"], kind: 'garden', timings: '6:00–20:00 (indicative)', fee: 'Free', stepFree: true, peak: [7, 18], hours: 1 }, [
        C('history', 'prj', 'Formerly Alfred Park, it is named after the revolutionary Chandra Shekhar Azad, who died here in 1931 during an encounter with the police. The Allahabad Museum is inside the park.', 'पहले अल्फ्रेड पार्क कहलाने वाला यह पार्क क्रांतिकारी चंद्रशेखर आज़ाद के नाम पर है, जो 1931 में यहीं पुलिस से मुठभेड़ में शहीद हुए। इलाहाबाद संग्रहालय इसी पार्क में है।')]),
    ],
  },
}

export const CITY_IDS = Object.keys(PACKS)
export const allPois = () => Object.entries(PACKS).flatMap(([city, p]) => p.pois.map(po => ({ ...po, city })))
export const findPoi = id => allPois().find(p => p.id === id)
