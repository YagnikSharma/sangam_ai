// Optional platform capabilities (available when the app runs as a claude.ai artifact).
// Every feature has an offline fallback, so `null` is a normal answer here.
const memo = {}
export function cap(name) {
  if (!(name in memo)) {
    memo[name] = (async () => {
      try {
        const c = typeof window !== 'undefined' && window.claude
        if (!c || typeof c.use !== 'function') return null
        return await Promise.race([c.use(name), new Promise(r => setTimeout(() => r(null), 20000))])
      } catch { return null }
    })()
  }
  return memo[name]
}

// Browser fallbacks
export function browserSpeak(text, lang) {
  try {
    speechSynthesis.cancel()
    const u = new SpeechSynthesisUtterance(text)
    u.lang = lang === 'hi' ? 'hi-IN' : 'en-IN'
    speechSynthesis.speak(u)
    return true
  } catch { return false }
}
export const browserRecognition = () => (typeof window !== 'undefined' && (window.SpeechRecognition || window.webkitSpeechRecognition)) || null

// Server-side Claude (Vercel deployment: /api/*). null when absent or switched off.
let st = null
export function serverAI() {
  if (!st) {
    st = (async () => {
      try {
        const ac = new AbortController(); const tm = setTimeout(() => ac.abort(), 4000)
        const r = await fetch('./api/status', { signal: ac.signal }); clearTimeout(tm)
        if (!r.ok) return null
        const j = await r.json()
        return j && j.enabled ? j : null
      } catch { return null }
    })()
  }
  return st
}
export async function postAI(path, body) {
  const r = await fetch('./api/' + path, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) })
  if (!r.ok) throw new Error('ai_' + r.status)
  return r.json()
}
// shrink a photo before upload (max 1024 px JPEG, base64)
export async function photoForUpload(file, max = 1024) {
  const url = URL.createObjectURL(file)
  try {
    const img = new Image(); img.src = url; await img.decode()
    const sc = Math.min(1, max / Math.max(img.width, img.height))
    const c = document.createElement('canvas'); c.width = Math.round(img.width * sc); c.height = Math.round(img.height * sc)
    c.getContext('2d').drawImage(img, 0, 0, c.width, c.height)
    return { media_type: 'image/jpeg', data: c.toDataURL('image/jpeg', 0.82).split(',')[1] }
  } finally { URL.revokeObjectURL(url) }
}
