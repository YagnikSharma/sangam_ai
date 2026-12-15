// POST /api/scan {image: {media_type, data(base64)}} -> place from the City Pack catalogue, or null. Never a free guess.
import { recognise } from '../src/lib/vision.js'
import { guard, bodyOf, json, errorJson, sampleFor } from '../server/ai.js'
import { PlaceSchema } from '../server/schemas.js'

const TYPES = ['image/jpeg', 'image/png', 'image/webp']

export async function POST(req) {
  const blocked = await guard(req)
  if (blocked) return blocked
  try {
    const b = await bodyOf(req, 3_000_000)
    const im = b.image || {}
    if (!TYPES.includes(im.media_type) || typeof im.data !== 'string' || !im.data.length) return json({ error: 'bad_image' }, 400)
    const r = await recognise(sampleFor(PlaceSchema, { effort: 'medium' }), [{ media_type: im.media_type, data: im.data }])
    return json({ poi: r.poi ? r.poi.id : null, confidence: r.confidence, top: r.top.map(p => p.id) })
  } catch (e) { return errorJson(e) }
}
