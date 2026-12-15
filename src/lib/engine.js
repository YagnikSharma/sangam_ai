// Sakha's answer engine.
// 1. Retrieve: BM25-style match over City Pack chunks (+ Dept-verified answers). No match -> "not sure" (grounding guard).
// 2. Compose: Claude (when the host offers it) writes the answer ONLY from the retrieved chunks, citing chunk ids;
//    any segment citing an id we did not provide is dropped. Without Claude, an offline composer uses the chunks as-is.
import { PACKS, SOURCES, allPois } from '../data/packs.js'
import { bestHour, hourLabel } from './crowd.js'

const STOP = new Set(('the a an is was of in to and what who when where why how did does do tell me about for this that it at on by are which i my ' +
  'visit please can you there here its be with from any some much many should we our us place happened happen history story famous special significance important know learn see whats ' +
  'ka ki ke hai kya kab kisne kahan mein se ko bataiye batao ' +
  'का की के है क्या कब किसने कहाँ कहां में से को बताइए बताओ कैसे पड़ा नाम किया गया था थी हैं और पर एक यह वह भी लिए जाना जाएँ जाऊँ इतिहास कहानी प्रसिद्ध हुआ ' +
  'मंदिर temple mandir').split(/\s+/))
const SYN = { build: 'built', made: 'built', constructed: 'built', builder: 'built', founder: 'founded', start: 'founded', started: 'founded', open: 'timings', opens: 'timings', close: 'timings', closes: 'timings', closed: 'timings', time: 'timings', hours: 'timings', ticket: 'fee', price: 'fee', cost: 'fee', entry: 'fee', crowd: 'crowd', rush: 'crowd', busy: 'crowd', wheelchair: 'access', steps: 'access', stairs: 'access', disabled: 'access', 'समय': 'timings', 'खुलता': 'timings', 'टिकट': 'fee', 'शुल्क': 'fee', 'भीड़': 'crowd', 'व्हीलचेयर': 'access', 'सीढ़ी': 'access', 'सीढ़ियाँ': 'access', 'बनवाया': 'built', 'बनाया': 'built', 'बनवाई': 'built', 'बना': 'built', 'बनी': 'built' }

export const tok = s => (s || '').toLowerCase().replace(/[^\p{L}\p{M}\p{N}\s]/gu, ' ').split(/\s+/).filter(w => w && !STOP.has(w)).map(w => SYN[w] || w)
const INTENTS = ['timings', 'fee', 'crowd', 'access']
const nameText = po => `${po.name} ${po.nameHi} ${po.id} ${(po.aka || []).join(' ')}`
// exact word, or same stem for longer words (consecrated ~ consecration)
const has = (set, w) => set.has(w) || (w.length >= 6 && [...set].some(x => x.length >= 6 && x.slice(0, 6) === w.slice(0, 6)))

// Visitor-info chunk generated from each place's metadata (indicative values).
function infoChunk(po, city) {
  const b = bestHour(po)
  return {
    id: `${po.id}#info`, l: 'info', s: 'upt', poi: po, city,
    t: `Timings (indicative): ${po.timings}. Entry: ${po.fee}. ${po.stepFree ? 'Step-free entry is available.' : 'There are steps at the entrance; ask staff for help.'} Least crowded today around ${hourLabel(b)} (sample crowd forecast). Plan about ${po.hours} hour(s).`,
    h: `समय (संकेतात्मक): ${po.timings}। प्रवेश: ${po.fee}। ${po.stepFree ? 'बिना सीढ़ी प्रवेश उपलब्ध है।' : 'प्रवेश पर सीढ़ियाँ हैं; कर्मचारियों से मदद लें।'} आज सबसे कम भीड़ लगभग ${hourLabel(b)} (नमूना पूर्वानुमान)। लगभग ${po.hours} घंटे रखें।`,
  }
}

export function allChunks(verified = []) {
  const out = []
  for (const [city, p] of Object.entries(PACKS)) {
    for (const po of p.pois) {
      po.chunks.forEach((c, i) => out.push({ ...c, id: `${po.id}#${i}`, poi: po, city }))
      out.push(infoChunk(po, city))
    }
  }
  for (const v of verified) {
    const po = allPois().find(x => x.id === v.poiId)
    if (po) out.push({ id: `dept#${v.id}`, l: 'dept', s: 'dept', poi: po, city: po.city, t: v.answer, h: v.answerHi || v.answer, q: v.q })
  }
  return out
}

export function retrieve(q, { city, verified = [] } = {}) {
  const qt = tok(q)
  if (!qt.length) return { chunks: [], qt }
  const chunks = allChunks(verified)
  // Dept-verified answers match on the question itself
  const vHit = chunks.filter(c => c.l === 'dept').map(c => { const vt = new Set(tok(c.q)); const hit = qt.filter(w => vt.has(w)).length; return { c, r: hit / Math.max(vt.size, qt.length) } }).filter(x => x.r >= 0.6).sort((a, b) => b.r - a.r)
  if (vHit.length) return { chunks: [vHit[0].c], qt, verified: true }
  const scored = chunks.filter(c => c.l !== 'dept').map(c => {
    const nm = new Set(tok(nameText(c.poi)))
    const nameHits = qt.filter(w => nm.has(w)).length
    const hay = new Set(tok(c.t + ' ' + c.h))
    const body = qt.filter(w => !nm.has(w) && has(hay, w)).length
    const intent = qt.filter(w => INTENTS.includes(w)).length && c.l === 'info' ? 2 : 0
    return { c, nameHits, s: nameHits * 3 + body + intent + (c.city === city ? 0.5 : 0) }
  }).filter(x => x.nameHits > 0).sort((a, b) => b.s - a.s)
  if (!scored.length) return { chunks: [], qt }
  const top = scored[0].c.poi.id
  const forPoi = scored.filter(x => x.c.poi.id === top)
  // relevance guard: the non-name words of the question must appear somewhere in this place's pack
  const nm = new Set(tok(nameText(forPoi[0].c.poi)))
  const rest = qt.filter(w => !nm.has(w))
  const hayAll = new Set(forPoi.flatMap(x => tok(x.c.t + ' ' + x.c.h)))
  const hitRate = rest.length ? rest.filter(w => has(hayAll, w) || INTENTS.includes(w)).length / rest.length : 1
  if (hitRate < 0.34) return { chunks: [], qt, near: forPoi[0].c.poi }
  return { chunks: forPoi.map(x => x.c), qt }
}

export const LABELS = {
  history: ['Recorded history', 'दर्ज इतिहास'], scripture: ['Scriptural tradition', 'शास्त्रीय परंपरा'],
  belief: ['Local belief', 'स्थानीय मान्यता'], info: ['Visitor info', 'यात्री जानकारी'], dept: ['Dept verified', 'विभाग सत्यापित'],
}
export const PERSONAS = {
  quick: ['Quick', 'संक्षेप'], child: ['Child', 'बच्चे'], scholar: ['Scholar', 'विद्वान'], pilgrim: ['Pilgrim', 'तीर्थयात्री'], access: ['Accessible', 'सुगम'],
}

function offlineCompose(r, { lang, persona }) {
  const hi = lang === 'hi'
  let cs = r.chunks
  const hasIntent = r.qt.some(w => INTENTS.includes(w))
  if (!hasIntent && !r.verified) cs = cs.filter(c => c.l !== 'info').concat(persona === 'pilgrim' || persona === 'access' ? cs.filter(c => c.l === 'info') : [])
  if (hasIntent) cs = [cs.find(c => c.l === 'info') || cs[0]]
  if (persona === 'quick') cs = cs.slice(0, 1)
  const pre = persona === 'child' ? (hi ? 'एक कहानी सुनो! ' : "Here's a story! ") : persona === 'pilgrim' ? '🙏 ' : ''
  return cs.map((c, i) => ({ id: c.id, l: c.l, s: c.s, text: (i === 0 ? pre : '') + (hi ? c.h : c.t) }))
}

async function claudeCompose(q, r, { lang, persona, sample }) {
  const src = r.chunks.map(c => ({ id: c.id, label: c.l, text: c.t, hindi: c.h }))
  const prompt = `You are Sakha (सखा), the friendly AI tourism companion of Uttar Pradesh Tourism.
Answer the visitor's question using ONLY the facts in SOURCES. Never add facts that are not in SOURCES.
If SOURCES do not answer the question, set notSure to true and return no segments.
Reply language: ${lang === 'hi' ? 'Hindi (Devanagari script)' : 'English'}.
Style for persona "${persona}": quick = 1 short sentence; child = simple and warm, like a short story for a 10-year-old; scholar = precise, all relevant sources; pilgrim = respectful, include darshan timings if given; access = mention step-free access and timings.
Faith and belief must be attributed respectfully ("By tradition…", "Devotees believe…"), never stated as recorded fact.
Each segment must restate facts from exactly one source and give that source's id.

SOURCES:
${JSON.stringify(src)}

QUESTION: ${JSON.stringify(q)}

Return only JSON: {"notSure": boolean, "segments": [{"sourceId": string, "text": string}]}`
  const out = await sample.json(prompt, { modelTier: 'default' })
  const ids = new Map(r.chunks.map(c => [c.id, c]))
  if (!out || out.notSure) return []
  return (Array.isArray(out.segments) ? out.segments : [])
    .filter(s => s && ids.has(s.sourceId) && typeof s.text === 'string' && s.text.trim())
    .slice(0, 4)
    .map(s => { const c = ids.get(s.sourceId); return { id: c.id, l: c.l, s: c.s, text: s.text.trim().slice(0, 600) } })
}

export async function ask(q, { city, lang, persona, verified, sample }) {
  const t0 = performance.now()
  const r = retrieve(q, { city, verified })
  if (!r.chunks.length) return { none: true, near: r.near, ms: Math.round(performance.now() - t0), via: 'guard' }
  let segs = null, via = 'offline'
  if (sample) {
    try { segs = await claudeCompose(q, r, { lang, persona, sample }); via = 'claude' } catch { segs = null; via = 'offline' }
    if (segs && !segs.length) return { none: true, near: r.chunks[0].poi, ms: Math.round(performance.now() - t0), via: 'claude' }
  }
  if (!segs) segs = offlineCompose(r, { lang, persona })
  return { poi: r.chunks[0].poi, city: r.chunks[0].city, segs, via, ms: Math.round(performance.now() - t0), verified: !!r.verified }
}

export const srcOf = k => SOURCES[k] || SOURCES.upt
