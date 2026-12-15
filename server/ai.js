// Server-side Claude for the Vercel deployment (never runs in the browser; the key stays on the server).
//
// Switches (Vercel → Project → Settings → Environment Variables):
//   ANTHROPIC_API_KEY   required. Set it in Vercel only, never in code or git.
//   SAKHA_AI_ENABLED    "true" to turn Claude on. Anything else = offline engine only (kill switch).
//   SAKHA_AI_UNTIL      optional date, e.g. 2026-12-31. After this day Claude switches itself off.
//   SAKHA_MODEL         optional, default claude-opus-5-5 (e.g. claude-haiku-5-5 is much cheaper).
//   SAKHA_RATE_PER_10M  optional, requests per visitor IP per 10 minutes (default 20).
//
// The hard money cap is the monthly spend limit you set in the Claude Console. Set one.
import Anthropic from '@anthropic-ai/sdk'
import { zodOutputFormat } from '@anthropic-ai/sdk/helpers/zod'

export const MODEL = process.env.SAKHA_MODEL || 'claude-opus-5-5'
// models that accept server-side refusal fallbacks
const FALLBACK_OK = /^claude-(opus-5-5|opus-5|sonnet-5-5|fable-5-\d)$/.test(MODEL)

export function aiStatus() {
  const until = process.env.SAKHA_AI_UNTIL
  const expired = until ? Date.now() > new Date(until + 'T23:59:59+05:30').getTime() : false
  const enabled = process.env.SAKHA_AI_ENABLED === 'true' && !!process.env.ANTHROPIC_API_KEY && !expired
  return { enabled, model: enabled ? MODEL : null, until: until || null }
}

let client
const anthropic = () => (client ||= new Anthropic())

// --- per-IP rate limit (per server instance; the Console spend limit is the real cap) ---
const hits = new Map()
export function allowed(ip) {
  const max = +process.env.SAKHA_RATE_PER_10M || 20
  const now = Date.now(), win = 10 * 60 * 1000
  const list = (hits.get(ip) || []).filter(t => now - t < win)
  if (list.length >= max) { hits.set(ip, list); return false }
  list.push(now); hits.set(ip, list)
  if (hits.size > 5000) hits.clear()
  return true
}

// One Claude call that must return JSON matching a zod schema.
// images: [{ media_type, data(base64) }]
export async function claudeJson(schema, prompt, { images = [], effort = 'low', maxTokens = 4000 } = {}) {
  const format = zodOutputFormat(schema)
  const content = [...images.map(im => ({ type: 'image', source: { type: 'base64', media_type: im.media_type, data: im.data } })), { type: 'text', text: prompt }]
  const req = {
    model: MODEL,
    max_tokens: maxTokens,
    output_config: { effort, format },
    messages: [{ role: 'user', content }],
  }
  const res = FALLBACK_OK
    ? await anthropic().beta.messages.create({ ...req, betas: ['server-side-fallback-2026-07-01'], fallbacks: 'default' })
    : await anthropic().messages.create(req)
  if (res.stop_reason === 'refusal') throw new Error('refused')
  if (res.stop_reason === 'max_tokens') throw new Error('truncated')
  const text = res.content.filter(b => b.type === 'text').map(b => b.text).join('')
  return format.parse(text) // throws if the JSON does not match the schema
}

// The `sample`-shaped adapter the shared app code expects (see src/lib/engine.js, planner.js, vision.js).
export const sampleFor = (schema, opts) => ({ json: (prompt, o = {}) => claudeJson(schema, prompt, { ...opts, images: o.images || [] }) })

// --- tiny helpers for the handlers ---
export const json = (body, status = 200) => new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } })
export const ipOf = req => (req.headers.get('x-forwarded-for') || '').split(',')[0].trim() || 'local'

export async function guard(req) {
  const st = aiStatus()
  if (!st.enabled) return json({ error: 'ai_off' }, 503)
  if (!allowed(ipOf(req))) return json({ error: 'rate_limited' }, 429)
  return null
}

export async function bodyOf(req, maxBytes = 3_000_000) {
  const len = +(req.headers.get('content-length') || 0)
  if (len > maxBytes) throw new Error('too_large')
  const text = await req.text()
  if (text.length > maxBytes) throw new Error('too_large')
  return JSON.parse(text || '{}')
}

export function errorJson(e) {
  if (e instanceof Anthropic.RateLimitError) return json({ error: 'busy' }, 429)
  if (e instanceof Anthropic.AuthenticationError) return json({ error: 'ai_misconfigured' }, 503)
  if (e instanceof Anthropic.APIError) return json({ error: 'ai_error' }, 502)
  if (e && e.message === 'too_large') return json({ error: 'too_large' }, 413)
  return json({ error: 'failed' }, 500)
}
