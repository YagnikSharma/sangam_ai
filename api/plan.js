// POST /api/plan {text, city} -> structured trip request (the agents then plan in the browser).
import { PACKS } from '../src/data/packs.js'
import { understand } from '../src/lib/planner.js'
import { guard, bodyOf, json, errorJson, sampleFor } from '../server/ai.js'
import { TripSchema } from '../server/schemas.js'

export async function POST(req) {
  const blocked = await guard(req)
  if (blocked) return blocked
  try {
    const b = await bodyOf(req, 20_000)
    const text = String(b.text ?? '').slice(0, 400)
    const city = PACKS[b.city] ? b.city : 'mathura-vrindavan'
    return json(await understand(text, city, sampleFor(TripSchema, { effort: 'low' })))
  } catch (e) { return errorJson(e) }
}
