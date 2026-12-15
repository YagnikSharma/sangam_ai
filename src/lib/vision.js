// Place recognition from a photo, shared by the browser (claude.ai) and the server (/api/scan).
// Claude may pick ONLY from the City Pack catalogue, or return null.
import { PACKS, allPois, findPoi } from '../data/packs.js'

export function placePrompt() {
  const cat = allPois().map(p => ({ id: p.id, name: p.name, city: PACKS[p.city].name }))
  return `You identify Uttar Pradesh heritage places in a visitor's photo.
Choose ONLY from this catalogue: ${JSON.stringify(cat)}
If the photo does not clearly show one of them, return poiId null. Do not guess.
Return only JSON: {"poiId": string|null, "top3": [string], "confidence": number between 0 and 1}`
}

export async function recognise(sample, images) {
  const j = await sample.json(placePrompt(), { images, modelTier: 'default' })
  const conf = Math.max(0, Math.min(1, +(j && j.confidence) || 0))
  const poi = j && j.poiId ? findPoi(j.poiId) : null
  const top = (Array.isArray(j && j.top3) ? j.top3 : []).map(findPoi).filter(Boolean).slice(0, 3)
  return { poi: poi && conf >= 0.5 ? poi : null, confidence: conf, top }
}
