// POST /api/ask {q, city, lang, persona, verified[]} -> grounded answer.
// Retrieval and the source-id check run here, exactly as in the app; Claude only rewrites retrieved City Pack text.
import { PACKS, findPoi } from '../src/data/packs.js'
import { ask, PERSONAS } from '../src/lib/engine.js'
import { guard, bodyOf, json, errorJson, sampleFor } from '../server/ai.js'
import { AnswerSchema } from '../server/schemas.js'

const str = (v, n) => String(v ?? '').slice(0, n)

export async function POST(req) {
  const blocked = await guard(req)
  if (blocked) return blocked
  try {
    const b = await bodyOf(req, 60_000)
    const q = str(b.q, 300).trim()
    if (!q) return json({ error: 'empty' }, 400)
    const city = PACKS[b.city] ? b.city : 'mathura-vrindavan'
    const lang = b.lang === 'hi' ? 'hi' : 'en'
    const persona = PERSONAS[b.persona] ? b.persona : 'quick'
    const verified = (Array.isArray(b.verified) ? b.verified : []).slice(0, 30)
      .filter(v => v && typeof v.q === 'string' && typeof v.answer === 'string' && findPoi(v.poiId))
      .map(v => ({ id: str(v.id, 40), q: str(v.q, 300), poiId: v.poiId, answer: str(v.answer, 600), answerHi: str(v.answerHi, 600) }))
    const a = await ask(q, { city, lang, persona, verified, sample: sampleFor(AnswerSchema, { effort: 'low' }) })
    return json({
      none: !!a.none, via: a.via, ms: a.ms, verified: !!a.verified, city: a.city || null,
      poi: a.poi ? a.poi.id : null, near: a.near ? a.near.id : null,
      segs: (a.segs || []).map(s => ({ id: s.id, l: s.l, s: s.s, text: s.text })),
    })
  } catch (e) { return errorJson(e) }
}
