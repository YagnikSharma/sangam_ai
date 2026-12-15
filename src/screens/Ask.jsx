import { useEffect, useRef, useState } from 'react'
import { Mic, Send, Volume2, ShieldCheck, Sparkles, MapPin, Square } from 'lucide-react'
import { useApp, uid } from '../store.jsx'
import { PACKS } from '../data/packs.js'
import { ask, PERSONAS, srcOf } from '../lib/engine.js'
import { browserRecognition, browserSpeak, postAI } from '../lib/claude.js'
import { findPoi } from '../data/packs.js'
import { Sakha, Prov } from '../components/ui.jsx'
import { go } from '../lib/nav.js'

const SUGG = {
  'mathura-vrindavan': ['Tell me about Banke Bihari Temple', 'विश्राम घाट का नाम कैसे पड़ा?', 'Who built Govind Dev Temple?', 'Is Nidhivan open at night?'],
  lucknow: ['Who built Bara Imambara?', 'रेज़िडेंसी का इतिहास क्या है?', 'What is Rumi Darwaza?'],
  agra: ['Is the Taj Mahal open on Friday?', 'बेबी ताज किसने बनवाया?', 'Tell me about Fatehpur Sikri'],
  varanasi: ['When is the Ganga aarti at Dashashwamedh Ghat?', 'काशी विश्वनाथ मंदिर किसने बनवाया?', 'What happened at Sarnath?'],
  ayodhya: ['When was the Ram Mandir consecrated?', 'कनक भवन के बारे में बताइए', 'What is Ram ki Paidi?'],
  prayagraj: ['What is Triveni Sangam?', 'आनंद भवन क्या है?', 'Who built Allahabad Fort?'],
}
const isHindi = q => /[ऀ-ॿ]/.test(q)

export default function Ask() {
  const { s, set, t, caps, list, put, track } = useApp()
  const [msgs, setMsgs] = useState(() => { try { return JSON.parse(sessionStorage.getItem('sangam.chat') || '[]') } catch { return [] } })
  const [q, setQ] = useState(() => { try { const p = sessionStorage.getItem('sangam.prefill'); sessionStorage.removeItem('sangam.prefill'); return p ? `Tell me about ${p}` : '' } catch { return '' } })
  const [busy, setBusy] = useState(false)
  const [listening, setListening] = useState(false)
  const [speaking, setSpeaking] = useState(null)
  const end = useRef(null), recRef = useRef(null), fin = useRef(''), hooked = useRef(false), sendRef = useRef(null)
  const P = PACKS[s.city]
  const canMic = !!caps.dictation || !!browserRecognition()

  useEffect(() => { try { sessionStorage.setItem('sangam.chat', JSON.stringify(msgs.slice(-40))) } catch { /* ignore */ } end.current?.scrollIntoView({ behavior: s.a11y.calm ? 'auto' : 'smooth', block: 'end' }) }, [msgs, s.a11y.calm])

  async function send(text) {
    const qq = (text ?? q).trim()
    if (!qq || busy) return
    setQ('')
    const lang = isHindi(qq) ? 'hi' : s.lang
    const um = { id: uid(), who: 'u', text: qq }
    setMsgs(m => [...m, um])
    setBusy(true)
    let a = null
    if (!caps.sample && caps.server) {
      try {
        const r = await postAI('ask', { q: qq, city: s.city, lang, persona: s.persona, verified: list('verified').slice(0, 30) })
        a = { ...r, poi: r.poi ? findPoi(r.poi) : null, near: r.near ? findPoi(r.near) : null }
        if (!a.none && !a.poi) a = null
      } catch { a = null }
    }
    if (!a) a = await ask(qq, { city: s.city, lang, persona: s.persona, verified: list('verified'), sample: caps.sample })
    setBusy(false)
    track({ type: 'q', ok: !a.none, lang, via: a.via, q: qq.slice(0, 120) })
    if (a.none) put('gaps', { q: qq, city: s.city, lang, status: 'open' })
    const bm = { id: uid(), who: 'b', lang, ...a, poi: a.poi ? { id: a.poi.id, name: a.poi.name, nameHi: a.poi.nameHi } : null, near: a.near ? { id: a.near.id, name: a.near.name, nameHi: a.near.nameHi } : null }
    setMsgs(m => [...m, bm])
    if (s.a11y.autoRead) speak(bm)
  }

  sendRef.current = send

  function textOf(m) {
    if (m.none) return notSureText(m.lang)
    return [m.lang === 'hi' ? m.poi.nameHi : m.poi.name, ...m.segs.map(x => x.text)].join('. ')
  }
  async function speak(m) {
    const text = textOf(m).slice(0, 1900)
    if (speaking === m.id) { try { caps.tts ? caps.tts.stop() : speechSynthesis.cancel() } catch { /* ignore */ } setSpeaking(null); return }
    setSpeaking(m.id)
    if (caps.tts) { try { await caps.tts.speak(text, { language: m.lang === 'hi' ? 'hi' : 'en', rate: s.a11y.large ? 0.85 : 1 }) } catch { browserSpeak(text, m.lang) } setSpeaking(null) }
    else { browserSpeak(text, m.lang); setTimeout(() => setSpeaking(null), 4000) }
  }

  async function mic() {
    if (listening) { try { recRef.current?.stop() } catch { /* ignore */ } setListening(false); return }
    if (caps.dictation) {
      const d = caps.dictation
      if (!hooked.current) {
        hooked.current = true
        d.onPartial(({ text }) => setQ(fin.current + text))
        d.onFinal(({ text }) => { fin.current += text + ' '; setQ(fin.current) })
        d.onState(({ state }) => {
          const on = state === 'listening'
          setListening(on)
          if (!on && fin.current.trim()) { const x = fin.current; fin.current = ''; sendRef.current(x) }
        })
      }
      fin.current = ''
      recRef.current = { stop: () => d.stop() }
      d.start().catch(() => setListening(false))
      setListening(true)
      return
    }
    const R = browserRecognition()
    if (!R) return
    const r = new R(); r.lang = s.lang === 'hi' ? 'hi-IN' : 'en-IN'
    r.onresult = e => send(e.results[0][0].transcript)
    r.onend = () => setListening(false)
    recRef.current = r
    try { r.start(); setListening(true) } catch { setListening(false) }
  }

  function notSureText(lang) {
    return lang === 'hi' ? 'मुझे इसकी पक्की जानकारी नहीं है। यह अभी मेरे सत्यापित सिटी पैक में नहीं है, इसलिए मैं अनुमान नहीं लगाऊँगा। मैंने यह प्रश्न पर्यटन विभाग को भेज दिया है।'
      : "I'm not sure about that. It isn't in my verified City Pack yet, so I won't guess. I've sent your question to the Tourism Department."
  }

  return (
    <div className="ask">
      <div className="persona" role="radiogroup" aria-label={t('Answer style', 'उत्तर शैली')}>
        {Object.entries(PERSONAS).map(([k, v]) => <button key={k} role="radio" aria-checked={s.persona === k} className={s.persona === k ? 'on' : ''} onClick={() => set({ persona: k })}>{t(v[0], v[1])}</button>)}
      </div>

      <div className="msgs" aria-live="polite">
        {!msgs.length && (
          <div className="welcome">
            <Sakha pose="phone" h={150} />
            <div>
              <h1>{t("Namaste! I'm Sakha.", 'नमस्ते! मैं सखा हूँ।')}</h1>
              <p className="mut">{t('Ask about any place in ', 'किसी भी स्थान के बारे में पूछें: ')}{t(P.name, P.nameHi)}{t('. I answer only from verified sources, and I say so when I am not sure.', '। मैं केवल सत्यापित स्रोतों से उत्तर देता हूँ, और पक्का न होने पर बता देता हूँ।')}</p>
            </div>
          </div>
        )}
        {msgs.map(m => m.who === 'u' ? <div key={m.id} className="m u">{m.text}</div> : (
          <div key={m.id} className={'m b' + (m.none ? ' none' : '')}>
            {m.none ? <>
              <p>{notSureText(m.lang)}</p>
              <p className="src"><ShieldCheck size={14} aria-hidden="true" /> {t('Grounding guard: no verified source answers this', 'ग्राउंडिंग सुरक्षा: कोई सत्यापित स्रोत नहीं')}</p>
              {m.near && <button className="link" onClick={() => go('place-' + m.near.id)}><MapPin size={14} aria-hidden="true" /> {t('What I do know about ', 'मुझे जो पता है: ')}{m.lang === 'hi' ? m.near.nameHi : m.near.name}</button>}
            </> : <>
              <button className="poiname" onClick={() => go('place-' + m.poi.id)}>{m.lang === 'hi' ? m.poi.nameHi : m.poi.name}</button>
              {m.segs.map(g => (
                <div key={g.id} className="segm">
                  <p>{g.text} <Prov l={g.l} /></p>
                  <p className="src">{t('Source', 'स्रोत')}: <a href={srcOf(g.s).url} target="_blank" rel="noopener noreferrer">{srcOf(g.s).title}</a></p>
                </div>
              ))}
              <div className="mrow">
                <button className="chipbtn" onClick={() => speak(m)} aria-pressed={speaking === m.id}>{speaking === m.id ? <Square size={14} /> : <Volume2 size={14} />} {speaking === m.id ? t('Stop', 'रोकें') : t('Read aloud', 'सुनें')}</button>
                <span className="via">{m.via === 'claude' ? <><Sparkles size={13} aria-hidden="true" /> {t('Claude, grounded', 'Claude, सत्यापित')}</> : t('Offline engine', 'ऑफ़लाइन इंजन')} · {m.ms} ms</span>
              </div>
            </>}
          </div>
        ))}
        {busy && <div className="m b typing" aria-label={t('Sakha is thinking', 'सखा सोच रहा है')}><i /><i /><i /></div>}
        <div ref={end} />
      </div>

      <div className="sugg">
        {(SUGG[s.city] || []).map(x => <button key={x} onClick={() => send(x)}>{x}</button>)}
      </div>

      <form className="inbar" onSubmit={e => { e.preventDefault(); send() }}>
        <input value={q} onChange={e => setQ(e.target.value)} placeholder={t('Ask Sakha… (Hindi or English)', 'सखा से पूछें… (हिंदी या अंग्रेज़ी)')} aria-label={t('Your question', 'आपका प्रश्न')} />
        {canMic && <button type="button" className={'icon' + (listening ? ' live' : '')} onClick={mic} aria-label={listening ? t('Stop listening', 'सुनना बंद करें') : t('Speak your question', 'बोलकर पूछें')} aria-pressed={listening}><Mic size={20} /></button>}
        <button type="submit" className="icon send" aria-label={t('Send', 'भेजें')} disabled={busy}><Send size={20} /></button>
      </form>
    </div>
  )
}
