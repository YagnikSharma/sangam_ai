// Multi-agent trip planner. Six specialist agents (Transport, Stay, Food, Guide & Experiences, Heritage Route,
// Accessibility) each own one part; the orchestrator returns ONE fixed estimated cost and re-optimises under
// locked / flexible constraints when the visitor negotiates. Prices are SAMPLE data.
import { PACKS } from '../data/packs.js'
import { catalogue } from '../data/demo.js'
import { bestHour, crowdAt, hourLabel, isOpen } from './crowd.js'

export const AGENTS = [
  { k: 'transport', en: 'Transport', hi: 'यात्रा' },
  { k: 'stay', en: 'Stay', hi: 'ठहराव' },
  { k: 'food', en: 'Food', hi: 'भोजन' },
  { k: 'guide', en: 'Guide & Experiences', hi: 'गाइड व अनुभव' },
  { k: 'route', en: 'Heritage Route', hi: 'हेरिटेज रूट' },
  { k: 'access', en: 'Accessibility', hi: 'सुगमता' },
]
export const CATS = [
  { k: 'stay', en: 'Stay', hi: 'ठहराव' }, { k: 'transport', en: 'Transport', hi: 'यात्रा' }, { k: 'food', en: 'Food', hi: 'भोजन' },
  { k: 'guide', en: 'Guide', hi: 'गाइड' }, { k: 'exp', en: 'Experiences', hi: 'अनुभव' },
]

// --- request understanding (offline parser; Claude is used first when available) ---
export function parseRequest(text, fallbackCity) {
  const s = (text || '').replace(/,/g, '')
  const lower = s.toLowerCase()
  const num = s.match(/(?:₹|rs\.?|inr)\s*(\d{3,6})|(\d{4,6})/i)
  const k = s.match(/(\d+(?:\.\d+)?)\s*k\b/i)
  const budget = num ? +(num[1] || num[2]) : k ? Math.round(+k[1] * 1000) : 15000
  const days = +((s.match(/(\d+)\s*(?:days?|din|दिन)/i) || [])[1] || 2)
  let travellers = +((s.match(/(?:for|of|with)\s*(\d+)\s*(?:people|persons|adults|travellers|log)?/i) || [])[1] || 0)
  if (!travellers) travellers = /parents|couple|माता|पिता|माँ-बाप/i.test(s) ? 2 : /family/i.test(lower) ? 4 : 2
  const elders = /parents|elderly|elders|senior|grand|बुज़ुर्ग|बुजुर्ग|माता|पिता/i.test(s)
  const kids = /kids|children|child|बच्चे/i.test(s)
  const wheelchair = /wheelchair|divyang|व्हीलचेयर|दिव्यांग/i.test(s)
  let city = fallbackCity
  for (const [id, p] of Object.entries(PACKS)) {
    const keys = [p.name, p.nameHi, ...p.name.split(/[–-]/), ...p.nameHi.split(/[–-]/), id]
    if (keys.some(x => x && s.toLowerCase().includes(x.toLowerCase()))) { city = id; break }
  }
  return { budget: Math.max(1000, Math.min(500000, budget)), days: Math.max(1, Math.min(7, days)), travellers: Math.max(1, Math.min(12, travellers)), elders, kids, wheelchair, city }
}

export async function understand(text, fallbackCity, sample) {
  const base = parseRequest(text, fallbackCity)
  if (!sample) return { ...base, via: 'offline' }
  try {
    const cities = Object.entries(PACKS).map(([id, p]) => `${id} (${p.name})`).join(', ')
    const j = await sample.json(`Extract a trip request as JSON. Cities allowed: ${cities}. If no city is named use "${fallbackCity}".
Request: ${JSON.stringify(text)}
Return only JSON: {"city": string, "days": integer 1-7, "travellers": integer 1-12, "budget": integer rupees (total), "elders": boolean, "kids": boolean, "wheelchair": boolean}`, { modelTier: 'quick' })
    const ok = j && PACKS[j.city]
    return ok ? {
      city: j.city, days: clamp(j.days, 1, 7, base.days), travellers: clamp(j.travellers, 1, 12, base.travellers),
      budget: clamp(j.budget, 1000, 500000, base.budget), elders: !!j.elders, kids: !!j.kids, wheelchair: !!j.wheelchair, via: 'claude',
    } : { ...base, via: 'offline' }
  } catch { return { ...base, via: 'offline' } }
}
const clamp = (v, a, b, d) => (Number.isFinite(+v) ? Math.max(a, Math.min(b, Math.round(+v))) : d)

// --- negotiation text -> constraints ---
export function parseNegotiation(text, prev) {
  const s = (text || '').replace(/,/g, '')
  const m = s.match(/(?:₹|rs\.?)\s*(\d{3,6})|(\d{4,6})/i)
  const target = m ? +(m[1] || m[2]) : Math.round(prev.total * 0.8)
  const locks = { ...prev.locks }
  if (/darshan|दर्शन/i.test(s)) locks.darshan = true
  if (/(keep|don'?t (touch|change|compromise))[^,.;]{0,20}(stay|hotel)/i.test(text || '')) locks.stay = true
  if (/(keep|don'?t (touch|change|compromise))[^,.;]{0,20}(guide)/i.test(text || '')) locks.guide = true
  const flex = []
  if (/stay|hotel|homestay|simpler|ठहर|सस्त/i.test(s) && !locks.stay) flex.push('stay')
  if (/transport|cab|taxi|travel/i.test(s)) flex.push('transport')
  if (/food|eat|खाना/i.test(s)) flex.push('food')
  return { target, locks, flex }
}

function scaled(city, days, travellers) {
  const cat = catalogue(city)
  const f = { stay: days / 2, transport: days / 2, food: (days / 2) * (travellers / 2), guide: days / 2, exp: travellers / 2 }
  for (const k of Object.keys(cat)) cat[k] = cat[k].map(o => ({ ...o, p: Math.round((o.p * f[k]) / 50) * 50 }))
  return cat
}

// Orchestrator: start from the best tier that fits, then downgrade flexible items first until under target.
export function choose({ city, days, travellers, target, locks = {}, flex = [], start }) {
  const cat = scaled(city, days, travellers)
  const sel = {}
  for (const c of CATS.map(x => x.k)) {
    if (start && start[c]) { sel[c] = cat[c].find(o => o.id === start[c].id) || cat[c][0]; continue }
    const opts = [...cat[c]].sort((a, b) => b.p - a.p)
    sel[c] = opts.find(o => o.p <= target * 0.38) || opts[opts.length - 1]
  }
  const sum = () => CATS.reduce((a, c) => a + sel[c.k].p, 0)
  const order = [...new Set([...flex, 'exp', 'transport', 'stay', 'food', 'guide'])]
  // agents take turns: one step down per item, flexible items first, so no single item is gutted
  const ord = order.filter(c => !locks[c])
  let i = 0, guard = 0
  while (sum() > target && guard++ < 60) {
    let moved = false
    for (let k = 0; k < ord.length; k++) {
      const c = ord[(i + k) % ord.length]
      if (locks.darshan && c === 'guide' && sel.guide.tier <= 1) continue
      const cheaper = cat[c].filter(o => o.p < sel[c].p).sort((a, b) => b.p - a.p)[0]
      if (cheaper) { sel[c] = cheaper; moved = true; i = (i + k + 1) % ord.length; break }
    }
    if (!moved) break
  }
  return { sel, total: sum() }
}

// Heritage Route agent: visit each place at its least-crowded hour, pack into days.
export function itinerary({ city, days, elders, wheelchair, date = new Date() }) {
  let pois = PACKS[city].pois
  if (wheelchair) pois = [...pois].sort((a, b) => (b.stepFree ? 1 : 0) - (a.stepFree ? 1 : 0))
  const cap = elders || wheelchair ? 5 : 7
  const plan = Array.from({ length: days }, () => ({ hours: 0, stops: [] }))
  for (const po of pois) {
    const d = plan.find(x => x.hours + po.hours <= cap)
    if (!d) break
    d.hours += po.hours
    d.stops.push({ po, hour: bestHour(po, date, 6, 20), crowd: 0 })
  }
  // walk each day forward in time: every place goes to its least-crowded OPEN hour from now on,
  // with a small penalty for waiting; a place that cannot open later that day moves to the next day.
  const start = elders || wheelchair ? 8 : 7
  let carry = []
  for (const d of plan) {
    const todo = [...carry, ...d.stops].sort((a, b) => a.hour - b.hour)
    carry = []
    let cur = start
    const out = []
    for (const s of todo) {
      let best = null, score = 1e9
      for (let h = cur; h <= 20; h++) {
        if (!isOpen(s.po, h, date)) continue
        const sc = crowdAt(s.po, h, date) + (h - cur) * 4
        if (sc < score) { score = sc; best = h }
      }
      if (best == null) { carry.push(s); continue }
      out.push({ po: s.po, hour: best, crowd: crowdAt(s.po, best, date), label: hourLabel(best) })
      cur = best + Math.ceil(s.po.hours)
    }
    d.stops = out
  }
  return plan.filter(d => d.stops.length)
}

export function agentMessages(res, req, lang) {
  const hi = lang === 'hi'
  const st = res.itinerary.reduce((a, d) => a + d.stops.length, 0)
  return {
    transport: hi ? `3 विकल्प → ${res.sel.transport.n}` : `3 options → ${res.sel.transport.n}`,
    stay: hi ? `4 विकल्प, होमस्टे सहित` : `4 options incl. homestays`,
    food: hi ? `स्थानीय भोजन चुना` : `local food picked`,
    guide: hi ? `प्रमाणित स्थानीय गाइड` : `certified local guides`,
    route: hi ? `${st} स्थान, कम भीड़ के समय` : `${st} places at low-crowd hours`,
    access: req.elders || req.wheelchair ? (hi ? 'धीमी गति, विश्राम, बिना सीढ़ी पहले' : 'slow pace, rest stops, step-free first') : (hi ? 'कोई विशेष ज़रूरत नहीं' : 'no special needs'),
  }
}

export function planTrip(req, opts = {}) {
  const r = choose({ city: req.city, days: req.days, travellers: req.travellers, target: opts.target ?? req.budget, locks: opts.locks, flex: opts.flex, start: opts.start })
  return { ...r, req, target: opts.target ?? req.budget, locks: opts.locks || {}, flex: opts.flex || [], itinerary: itinerary(req) }
}
