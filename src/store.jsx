import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import { cap, serverAI } from './lib/claude.js'

const KEY = 'sangam.v1'
const INITIAL = {
  lang: 'en', city: 'mathura-vrindavan', persona: 'quick',
  a11y: { large: false, contrast: false, calm: false, autoRead: false },
  onboarded: false, demoHour: null,
  trips: [], points: 0, redeemed: [], enquiries: [], rides: [], joined: [],
  // shared with the Dept (db when available, else this browser only)
  gaps: [], verified: [], contrib: [],
  log: [], // anonymised usage events (no personal data)
}

function load() {
  try { const s = JSON.parse(localStorage.getItem(KEY) || 'null'); return s ? { ...INITIAL, ...s, a11y: { ...INITIAL.a11y, ...(s.a11y || {}) } } : INITIAL } catch { return INITIAL }
}

const Ctx = createContext(null)
export const useApp = () => useContext(Ctx)
export const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7)

const SHARED = ['gaps', 'verified', 'contrib']

export function AppProvider({ children }) {
  const [s, setS] = useState(load)
  const [shared, setShared] = useState({ gaps: null, verified: null, contrib: null })
  const [caps, setCaps] = useState({ sample: null, tts: null, dictation: null, db: null, server: null })
  const [toastMsg, setToast] = useState(null)
  const dbRef = useRef(null)

  useEffect(() => { try { localStorage.setItem(KEY, JSON.stringify({ ...s, log: s.log.slice(-300) })) } catch { /* storage unavailable */ } }, [s])

  // light up optional capabilities as they arrive
  useEffect(() => {
    let off = []
    for (const n of ['sample', 'tts', 'dictation']) cap(n).then(v => v && setCaps(c => ({ ...c, [n]: v })))
    serverAI().then(v => v && setCaps(c => ({ ...c, server: v })))
    cap('db').then(db => {
      if (!db) return
      dbRef.current = db
      setCaps(c => ({ ...c, db }))
      for (const col of SHARED) {
        try {
          const u = db.collection(col).onSnapshot(snap => {
            setShared(x => ({ ...x, [col]: snap.docs.map(d => ({ ...d.data(), id: d.id })) }))
          }, () => {})
          if (typeof u === 'function') off.push(u)
        } catch { /* collection unavailable */ }
      }
    })
    return () => off.forEach(f => f())
  }, [])

  const set = useCallback(patch => setS(x => ({ ...x, ...(typeof patch === 'function' ? patch(x) : patch) })), [])
  const t = useCallback((en, hi) => (s.lang === 'hi' && hi ? hi : en), [s.lang])
  const toast = useCallback(m => { setToast(m); clearTimeout(window.__tt); window.__tt = setTimeout(() => setToast(null), 2600) }, [])
  const track = useCallback(ev => set(x => ({ log: [...x.log.slice(-299), { ...ev, at: Date.now(), city: x.city }] })), [set])

  // shared list = db rows (if any) merged with this browser's rows
  const list = useCallback(col => {
    const mine = s[col] || []
    const db = shared[col] || []
    const ids = new Set(db.map(r => r.id))
    return [...db, ...mine.filter(r => !ids.has(r.id))].sort((a, b) => (b.at || 0) - (a.at || 0))
  }, [s, shared])

  const put = useCallback(async (col, row) => {
    const r = { ...row, id: row.id || uid(), at: row.at || Date.now() }
    set(x => ({ [col]: [r, ...(x[col] || []).filter(y => y.id !== r.id)] }))
    const db = dbRef.current
    if (db) { try { await db.doc(`${col}/${r.id}`).set(r) } catch { /* viewers may not write: kept locally */ } }
    return r
  }, [set])

  const value = useMemo(() => ({ s, set, t, toast, toastMsg, track, caps, list, put, hi: s.lang === 'hi' }), [s, set, t, toast, toastMsg, track, caps, list, put])
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export function resetDemo() { try { localStorage.removeItem(KEY) } catch { /* ignore */ } location.hash = ''; location.reload() }
