// Tests the Vercel /api handlers against a FAKE Claude API (no key, no cost).
// Run: npm test
import http from 'node:http'
const R = new URL('../', import.meta.url).href
const seen = []
let mode = 'good'
const srv = http.createServer((req, res) => {
  let b = ''; req.on('data', c => b += c); req.on('end', () => {
    const body = JSON.parse(b); seen.push({ url: req.url, headers: req.headers, body })
    const prompt = body.messages[0].content.filter(c => c.type === 'text').map(c => c.text).join('')
    let out
    if (prompt.includes('QUESTION:')) {
      const ids = [...prompt.matchAll(/"id":"([^"]+)"/g)].map(m => m[1])
      out = mode === 'inject' ? { notSure: false, segments: [{ sourceId: 'fake#9', text: 'Invented fact' }, { sourceId: ids[0], text: 'Grounded line from ' + ids[0] }] } : { notSure: false, segments: [{ sourceId: ids[0], text: 'Grounded line from ' + ids[0] }] }
    } else if (prompt.includes('Extract a trip')) out = { city: 'agra', days: 1, travellers: 4, budget: 10000, elders: false, kids: true, wheelchair: false }
    else out = { poiId: 'tajmahal', top3: ['tajmahal', 'agrafort'], confidence: 0.92 }
    res.setHeader('content-type', 'application/json')
    res.end(JSON.stringify({ id: 'msg_test', type: 'message', role: 'assistant', model: body.model, content: [{ type: 'text', text: JSON.stringify(out) }], stop_reason: 'end_turn', stop_sequence: null, usage: { input_tokens: 10, output_tokens: 10 } }))
  })
}).listen(4499)
Object.assign(process.env, { ANTHROPIC_API_KEY: 'test-not-a-key', ANTHROPIC_BASE_URL: 'http://localhost:4499', SAKHA_AI_ENABLED: 'true', SAKHA_RATE_PER_10M: '8' })
const post = (o, ip = '1.1.1.1') => new Request('http://x/api', { method: 'POST', headers: { 'content-type': 'application/json', 'x-forwarded-for': ip }, body: JSON.stringify(o) })
const ok = (c, m) => { console.log(c ? 'PASS' : 'FAIL', m); if (!c) process.exitCode = 1 }
const status = await import(R + 'api/status.js'), ask = await import(R + 'api/ask.js'), plan = await import(R + 'api/plan.js'), scan = await import(R + 'api/scan.js')

let j = await (status.GET()).json(); ok(j.enabled && j.model === 'claude-opus-5-5', 'status on, model ' + j.model)
let r = await ask.POST(post({ q: 'Who built Bara Imambara?', city: 'lucknow', lang: 'en', persona: 'quick' })); j = await r.json()
ok(r.status === 200 && j.via === 'claude' && j.poi === 'baraimambara' && j.segs[0].id.startsWith('baraimambara#'), 'ask grounded via claude -> ' + JSON.stringify(j.segs[0]))
const last = seen.at(-1)
ok(last.body.model === 'claude-opus-5-5', 'request model')
ok(last.body.fallbacks === 'default' && /server-side-fallback-2026-07-01/.test(last.headers['anthropic-beta'] || ''), 'refusal fallbacks on (beta header ' + last.headers['anthropic-beta'] + ')')
ok(last.body.output_config && last.body.output_config.format && last.body.output_config.format.type === 'json_schema' && last.body.output_config.effort === 'low', 'structured output + effort low')
ok(!('thinking' in last.body) && !('temperature' in last.body), 'no thinking/temperature params (Opus 5.5 rules)')
const n0 = seen.length
r = await ask.POST(post({ q: 'Who built the Eiffel Tower?', city: 'agra' })); j = await r.json()
ok(j.none && seen.length === n0, 'trick question refused WITHOUT calling Claude')
mode = 'inject'; r = await ask.POST(post({ q: 'Tell me about Prem Mandir', city: 'mathura-vrindavan' })); j = await r.json(); mode = 'good'
ok(j.segs.length === 1 && !j.segs.some(s => s.id === 'fake#9'), 'segment citing an unknown source dropped')
r = await plan.POST(post({ text: '1 day in Agra for a family of 4, 10k', city: 'lucknow' })); j = await r.json()
ok(j.city === 'agra' && j.travellers === 4 && j.via === 'claude', 'plan parsed by claude -> ' + JSON.stringify(j))
r = await scan.POST(post({ image: { media_type: 'image/jpeg', data: Buffer.from('fakejpeg').toString('base64') } })); j = await r.json()
ok(j.poi === 'tajmahal' && seen.at(-1).body.messages[0].content[0].type === 'image', 'scan -> ' + JSON.stringify(j))
r = await scan.POST(post({ image: { media_type: 'text/html', data: 'x' } })); ok(r.status === 400, 'scan rejects non-image')
r = await ask.POST(post({ q: 'x'.repeat(10) }, '9.9.9.9')); for (let i = 0; i < 9; i++) r = await ask.POST(post({ q: 'Who built Bara Imambara?' }, '9.9.9.9'))
ok(r.status === 429, 'rate limit per IP -> ' + r.status)
process.env.SAKHA_AI_UNTIL = '2020-01-01'; j = await (status.GET()).json(); ok(!j.enabled, 'auto-off after SAKHA_AI_UNTIL')
r = await ask.POST(post({ q: 'Who built Bara Imambara?' }, '2.2.2.2')); ok(r.status === 503, 'expired -> 503 (app falls back to offline)')
delete process.env.SAKHA_AI_UNTIL; process.env.SAKHA_AI_ENABLED = 'false'; j = await (status.GET()).json(); ok(!j.enabled, 'kill switch off')
srv.close()
