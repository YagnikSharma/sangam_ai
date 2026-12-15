// GET /api/status -> is server-side Claude on? (the app falls back to its offline engine when it is not)
import { aiStatus, json } from '../server/ai.js'
export function GET() { return json(aiStatus()) }
