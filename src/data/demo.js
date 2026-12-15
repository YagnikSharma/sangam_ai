// SAMPLE DATA for the prototype. Everything in this file is synthetic and is labelled "Sample" in the UI,
// except HELPLINES (public national numbers) and the festival months (widely known; exact dates vary each year).
import { PACKS } from './packs.js'

// ---------- trip catalogue (trip totals for 2 travellers; synthetic) ----------
const base = {
  stay: [['Heritage hotel', 5200, 3], ['Mid-range hotel', 2800, 2], ['Family homestay (local host)', 1500, 1, 1], ['Dharamshala / guest house', 900, 0, 1]],
  transport: [['Private AC cab', 5000, 3], ['E-rickshaw passes + shared cab', 1800, 1, 1], ['Train + e-rickshaw', 1100, 0]],
  food: [['Hotel restaurants', 1600, 2], ['Local thali & street-food trail', 700, 1, 1], ['Temple prasadam + dhabas', 450, 0, 1]],
  guide: [['Certified guide, full day', 2400, 2, 1], ['Certified guide, half day', 1200, 1, 1], ['Self-guided with Sakha audio', 0, 0]],
  exp: [['Boat ride + evening aarti', 900, 2], ['Craft workshop with local artisans', 800, 1, 1], ['Free light show / heritage walk', 0, 0]],
}
const CITY_FLAVOUR = {
  'mathura-vrindavan': { stay: 'near Prem Mandir', exp: 'Yamuna boat at Vishram Ghat', craft: 'Thakurji poshak (deity dress) workshop' },
  lucknow: { stay: 'in Hazratganj', exp: 'Gomti riverfront evening', craft: 'Chikankari embroidery workshop (ODOP)' },
  agra: { stay: 'near the Taj East Gate', exp: 'Sunset at Mehtab Bagh', craft: 'Marble inlay (pietra dura) workshop' },
  varanasi: { stay: 'near the ghats', exp: 'Ganga boat at dawn + aarti', craft: 'Banarasi silk weaving visit (ODOP)' },
  ayodhya: { stay: 'near Ram ki Paidi', exp: 'Saryu aarti at Ram ki Paidi', craft: 'Local jaggery (gur) unit visit (ODOP)' },
  prayagraj: { stay: 'in Civil Lines', exp: 'Boat to Triveni Sangam', craft: 'Moonj grass craft workshop (ODOP)' },
}
const CITY_MULT = { 'mathura-vrindavan': 1, lucknow: 1.1, agra: 1.2, varanasi: 1.05, ayodhya: 1, prayagraj: 0.95 }

export function catalogue(city) {
  const f = CITY_FLAVOUR[city], m = CITY_MULT[city]
  const out = {}
  for (const [k, list] of Object.entries(base)) {
    out[k] = list.map(([n, p, tier, local]) => {
      let name = n
      if (k === 'stay' && tier >= 2) name = `${n} ${f.stay}`
      if (k === 'exp' && tier === 2) name = f.exp
      if (k === 'exp' && tier === 1) name = f.craft
      return { id: k + tier, n: name, p: Math.round((p * m) / 50) * 50, tier, local: !!local }
    })
  }
  return out
}

// ---------- helplines (public numbers, India) ----------
export const HELPLINES = [
  { n: 'Emergency', hi: 'आपातकाल', num: '112', tone: 'red' },
  { n: 'Ambulance', hi: 'एम्बुलेंस', num: '108', tone: 'red' },
  { n: 'Tourist helpline', hi: 'पर्यटक हेल्पलाइन', num: '1363', tone: 'teal' },
  { n: 'Women helpline', hi: 'महिला हेल्पलाइन', num: '1090', tone: 'violet' },
]

export const FACILITY_TYPES = [
  { k: 'toilet', en: 'Toilet', hi: 'शौचालय', icon: 'Bath' },
  { k: 'water', en: 'Drinking water', hi: 'पेयजल', icon: 'Droplet' },
  { k: 'medical', en: 'Medical aid', hi: 'चिकित्सा', icon: 'Cross' },
  { k: 'police', en: 'Police booth', hi: 'पुलिस बूथ', icon: 'Shield' },
  { k: 'parking', en: 'Parking', hi: 'पार्किंग', icon: 'SquareParking' },
  { k: 'help', en: 'Help desk', hi: 'सहायता केंद्र', icon: 'Info' },
  { k: 'ramp', en: 'Wheelchair ramp', hi: 'व्हीलचेयर रैंप', icon: 'Accessibility' },
]

// deterministic pseudo-random from a string
export function seeded(str) { let h = 2166136261; for (const c of str) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return () => ((h = Math.imul(h ^ (h >>> 15), 2246822507) ^ Math.imul(h ^ (h >>> 13), 3266489909)) >>> 0) / 4294967296 }

// facilities: sample points generated around each place (deterministic)
export function facilities(city) {
  const out = []
  for (const po of PACKS[city].pois) {
    const r = seeded(po.id)
    for (const t of FACILITY_TYPES) {
      if (t.k === 'ramp' && !po.stepFree) continue
      const d = 0.0008 + r() * 0.004
      const a = r() * Math.PI * 2
      out.push({ id: `${po.id}-${t.k}`, type: t.k, near: po.id, lat: po.lat + Math.sin(a) * d, lng: po.lng + Math.cos(a) * d })
    }
  }
  return out
}

// ---------- festivals (month-level; dates vary by lunar calendar) ----------
export const FESTIVALS = [
  { id: 'holi', city: 'mathura-vrindavan', month: 3, en: 'Holi in Braj (incl. Lathmar Holi at Barsana)', hi: 'ब्रज की होली (बरसाना की लठमार होली सहित)', crowd: 2.2, note: 'Celebrations run for days before Holi. Very crowded: plan stays early.', noteHi: 'होली से कई दिन पहले से उत्सव। बहुत भीड़: ठहरने की बुकिंग पहले करें।' },
  { id: 'janmashtami', city: 'mathura-vrindavan', month: 8, en: 'Krishna Janmashtami', hi: 'श्रीकृष्ण जन्माष्टमी', crowd: 2.5, note: 'Midnight celebrations at Janmasthan and Vrindavan temples.', noteHi: 'जन्मस्थान और वृंदावन के मंदिरों में आधी रात का उत्सव।' },
  { id: 'mahotsav', city: 'lucknow', month: 11, en: 'Lucknow Mahotsav', hi: 'लखनऊ महोत्सव', crowd: 1.5, note: 'Culture, crafts and Awadhi food festival.', noteHi: 'संस्कृति, शिल्प और अवधी व्यंजनों का उत्सव।' },
  { id: 'tajmahotsav', city: 'agra', month: 2, en: 'Taj Mahotsav', hi: 'ताज महोत्सव', crowd: 1.4, note: 'Crafts, music and food fair near the Taj.', noteHi: 'ताज के पास शिल्प, संगीत और खान-पान मेला।' },
  { id: 'devdeepawali', city: 'varanasi', month: 11, en: 'Dev Deepawali', hi: 'देव दीपावली', crowd: 2.3, note: 'Ghats lit with lakhs of diyas on Kartik Purnima. Book boats very early.', noteHi: 'कार्तिक पूर्णिमा पर घाट लाखों दीयों से सजते हैं। नाव बहुत पहले बुक करें।' },
  { id: 'deepotsav', city: 'ayodhya', month: 10, en: 'Deepotsav', hi: 'दीपोत्सव', crowd: 2.4, note: 'Lakhs of diyas at Ram ki Paidi on the eve of Diwali.', noteHi: 'दीपावली की पूर्व संध्या पर राम की पैड़ी पर लाखों दीये।' },
  { id: 'maghmela', city: 'prayagraj', month: 1, en: 'Magh Mela', hi: 'माघ मेला', crowd: 2.4, note: 'Annual bathing fair at the Sangam (Jan–Feb). Main bathing days are the busiest.', noteHi: 'संगम पर वार्षिक स्नान मेला (जनवरी–फ़रवरी)। मुख्य स्नान पर्व पर सबसे अधिक भीड़।' },
]

// ---------- local marketplace (SAMPLE listings) ----------
const K = (type, name, nameHi, city, price, unit, extra = {}) => ({ id: `${city}-${type}-${name.toLowerCase().replace(/[^a-z]+/g, '-')}`, type, name, nameHi, city, price, unit, rating: 4 + ((name.length * 7) % 10) / 10, ...extra })
export const LISTINGS = [
  K('homestay', 'Radha Kunj Homestay', 'राधा कुंज होमस्टे', 'mathura-vrindavan', 1400, 'night', { tags: ['Family run', 'Veg kitchen'], verified: true }),
  K('guide', 'Braj Heritage Walks', 'ब्रज हेरिटेज वॉक', 'mathura-vrindavan', 1200, 'half day', { tags: ['Hindi', 'English'], verified: true }),
  K('artisan', 'Poshak Karigar Collective', 'पोशाक कारीगर समूह', 'mathura-vrindavan', 350, 'item', { tags: ['Deity dresses', 'Handmade'] }),
  K('homestay', 'Awadh Haveli Stay', 'अवध हवेली स्टे', 'lucknow', 1800, 'night', { tags: ['Heritage home'], verified: true }),
  K('artisan', 'Chikan Mahila Udyog', 'चिकन महिला उद्योग', 'lucknow', 900, 'item', { tags: ['Chikankari', 'ODOP', 'Women-led'], verified: true }),
  K('guide', 'Nawabi Lucknow Walks', 'नवाबी लखनऊ वॉक', 'lucknow', 1300, 'half day', { tags: ['Food walk', 'Old city'] }),
  K('guide', 'Taj Sunrise Guides', 'ताज सनराइज़ गाइड', 'agra', 1500, 'half day', { tags: ['ASI-approved style', 'English', 'French'], verified: true }),
  K('artisan', 'Pietra Dura Karkhana', 'पच्चीकारी कारखाना', 'agra', 1200, 'item', { tags: ['Marble inlay'] }),
  K('homestay', 'Yamuna View Homestay', 'यमुना व्यू होमस्टे', 'agra', 1600, 'night', { tags: ['Taj view terrace'] }),
  K('homestay', 'Ghat Side Guest House', 'घाट साइड गेस्ट हाउस', 'varanasi', 1300, 'night', { tags: ['Near Assi Ghat'], verified: true }),
  K('artisan', 'Banarasi Handloom Weavers', 'बनारसी हथकरघा बुनकर', 'varanasi', 4500, 'saree', { tags: ['Silk', 'ODOP', 'Handloom'], verified: true }),
  K('guide', 'Kashi Boatmen Co-op', 'काशी नाविक सहकारी', 'varanasi', 800, 'boat hour', { tags: ['Dawn boat', 'Aarti view'] }),
  K('homestay', 'Saryu Tat Homestay', 'सरयू तट होमस्टे', 'ayodhya', 1200, 'night', { tags: ['Walk to Ram ki Paidi'] }),
  K('guide', 'Ayodhya Darshan Guides', 'अयोध्या दर्शन गाइड', 'ayodhya', 1000, 'half day', { tags: ['Hindi', 'Elderly-friendly'], verified: true }),
  K('artisan', 'Moonj Shilp Samooh', 'मूंज शिल्प समूह', 'prayagraj', 450, 'item', { tags: ['Moonj grass', 'ODOP'], verified: true }),
  K('homestay', 'Sangam Kinare Stay', 'संगम किनारे स्टे', 'prayagraj', 1100, 'night', { tags: ['Near Kila Ghat'] }),
]

// ---------- carpool board (SAMPLE) ----------
export const RIDES = [
  { id: 'r1', from: 'lucknow', to: 'ayodhya', day: 'Sat', time: '06:30', seats: 2, price: 450, by: 'Ankit (sample)', car: 'Hatchback · AC' },
  { id: 'r2', from: 'agra', to: 'mathura-vrindavan', day: 'Sun', time: '07:00', seats: 3, price: 300, by: 'Neha (sample)', car: 'Sedan · AC' },
  { id: 'r3', from: 'varanasi', to: 'prayagraj', day: 'Fri', time: '05:45', seats: 1, price: 400, by: 'Ravi (sample)', car: 'SUV · AC' },
  { id: 'r4', from: 'mathura-vrindavan', to: 'agra', day: 'Sat', time: '16:00', seats: 2, price: 300, by: 'Pooja (sample)', car: 'Hatchback' },
  { id: 'r5', from: 'prayagraj', to: 'varanasi', day: 'Mon', time: '08:15', seats: 3, price: 400, by: 'Imran (sample)', car: 'SUV · AC' },
]

// ---------- rewards for contributed photos (SAMPLE partners) ----------
export const REWARDS = [
  { id: 'w1', en: '10% off at a verified homestay', hi: 'सत्यापित होमस्टे पर 10% छूट', pts: 100 },
  { id: 'w2', en: 'Free kulhad chai at a partner stall', hi: 'साझेदार स्टॉल पर मुफ़्त कुल्हड़ चाय', pts: 30 },
  { id: 'w3', en: '₹100 off a craft workshop', hi: 'शिल्प कार्यशाला पर ₹100 छूट', pts: 80 },
  { id: 'w4', en: 'Free boat ride (30 min)', hi: 'मुफ़्त नाव यात्रा (30 मिनट)', pts: 150 },
]

// ---------- Dept dashboard seed (SAMPLE, anonymised) ----------
export const DASH = {
  weekQuestions: [1520, 1610, 1702, 1655, 1890, 2140, 1963],
  languages: [['Hindi', 'हिंदी', 61], ['English', 'अंग्रेज़ी', 24], ['Bengali', 'बांग्ला', 5], ['Gujarati', 'गुजराती', 4], ['Marathi', 'मराठी', 3], ['Other', 'अन्य', 3]],
  topQuestions: [['Banke Bihari darshan timings', 920], ['Is the Taj Mahal open on Friday?', 760], ['Parking near Prem Mandir', 710], ['Ganga aarti time at Dashashwamedh', 640], ['Who built Bara Imambara?', 580], ['Lockers at Ram Mandir', 520], ['Nearest toilet', 440]],
  facilitySearches: [['toilet', 38], ['parking', 24], ['water', 17], ['medical', 9], ['help', 7], ['police', 5]],
  seedGaps: [
    { q: 'Is photography allowed inside Banke Bihari?', city: 'mathura-vrindavan' },
    { q: 'Wheelchair access at Bhool Bhulaiya?', city: 'lucknow' },
    { q: 'Is there a cloakroom at the Taj East Gate?', city: 'agra' },
  ],
}
