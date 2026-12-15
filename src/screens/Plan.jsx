import { useState } from 'react'
import { Lock, LockOpen, Sparkles, Check, Save, ArrowDown, TriangleAlert } from 'lucide-react'
import { useApp, uid } from '../store.jsx'
import { PACKS } from '../data/packs.js'
import { AGENTS, CATS, understand, planTrip, parseNegotiation, agentMessages } from '../lib/planner.js'
import { postAI } from '../lib/claude.js'
import { Level, SampleTag, Sakha, inr } from '../components/ui.jsx'
import { go } from '../lib/nav.js'

const EXAMPLES = {
  'mathura-vrindavan': 'Plan 2 days in Vrindavan for my parents, ₹15,000',
  lucknow: 'Plan 2 days in Lucknow for 2 people, ₹12,000',
  agra: '1 day in Agra for a family of 4, ₹10,000',
  varanasi: '3 days in Varanasi for 2, ₹18,000, with my elderly mother',
  ayodhya: '2 दिन अयोध्या, 2 लोग, ₹9,000',
  prayagraj: 'Plan 2 days in Prayagraj for 3 people, ₹12,000',
}
const sleep = ms => new Promise(r => setTimeout(r, ms))

export default function Plan() {
  const { s, t, caps, set, toast, track } = useApp()
  const [text, setText] = useState(EXAMPLES[s.city])
  const [req, setReq] = useState(null)
  const [agents, setAgents] = useState(null)
  const [res, setRes] = useState(null)
  const [prev, setPrev] = useState(null)
  const [neg, setNeg] = useState("Bring it to ₹10,000, don't compromise darshan time, stay can be simpler")
  const [busy, setBusy] = useState(false)

  async function run(r, opts = {}, before = null) {
    setBusy(true); setPrev(before)
    const st = Object.fromEntries(AGENTS.map(a => [a.k, { state: 'run', msg: t('working…', 'काम जारी…') }]))
    setAgents(st); setRes(null)
    const out = planTrip(r, opts)
    const msg = agentMessages(out, r, s.lang)
    // agents work in parallel; each reports when done
    await Promise.all(AGENTS.map(async a => { await sleep(s.a11y.calm ? 80 : 450 + Math.random() * 900); setAgents(x => ({ ...x, [a.k]: { state: 'done', msg: msg[a.k] } })) }))
    setRes(out); setBusy(false)
    track({ type: before ? 'negotiate' : 'plan', city: r.city, target: out.target, total: out.total })
  }

  async function start() {
    setBusy(true)
    let r = null
    if (!caps.sample && caps.server) { try { const x = await postAI('plan', { text, city: s.city }); if (x && PACKS[x.city]) r = x } catch { r = null } }
    if (!r) r = await understand(text, s.city, caps.sample)
    setReq(r); setBusy(false)
    run(r)
  }

  function negotiate() {
    const c = parseNegotiation(neg, res)
    run(req, { target: c.target, locks: c.locks, flex: c.flex, start: res.sel }, res)
  }
  function toggleLock(k) {
    const locks = { ...res.locks, [k]: !res.locks[k] }
    setRes({ ...res, locks })
  }
  function save() {
    const trip = { id: uid(), at: Date.now(), total: res.total, target: res.target, req: res.req, sel: res.sel, days: res.itinerary.map(d => d.stops.map(x => ({ id: x.po.id, name: x.po.name, nameHi: x.po.nameHi, label: x.label }))) }
    set(x => ({ trips: [trip, ...x.trips].slice(0, 10) }))
    toast(t('Trip saved', 'यात्रा सहेजी गई'))
  }

  const P = req ? PACKS[req.city] : PACKS[s.city]
  return (
    <div className="plan">
      <div className="pagehead">
        <div><h1>{t('Multi-agent trip planner', 'मल्टी-एजेंट यात्रा योजनाकार')}</h1><p className="mut">{t('Six specialist agents build one fixed estimated cost, then negotiate it with you.', 'छह विशेषज्ञ एजेंट एक तय अनुमानित लागत बनाते हैं, फिर आपसे मोलभाव करते हैं।')} <SampleTag>{t('Sample prices', 'नमूना कीमतें')}</SampleTag></p></div>
      </div>

      <form className="card" onSubmit={e => { e.preventDefault(); start() }}>
        <label className="lbl" htmlFor="pq">{t('Tell Sakha your trip in one line', 'एक लाइन में अपनी यात्रा बताएँ')}</label>
        <textarea id="pq" rows={2} value={text} onChange={e => setText(e.target.value)} />
        <div className="row wrap">
          {Object.entries(EXAMPLES).filter(([c]) => c !== s.city).slice(0, 2).map(([c, x]) => <button type="button" key={c} className="chipbtn" onClick={() => setText(x)}>{x}</button>)}
        </div>
        <button className="btn wide" disabled={busy}>{busy && !agents ? t('Understanding…', 'समझ रहा हूँ…') : t('Plan my trip', 'मेरी यात्रा बनाएँ')}</button>
      </form>

      {req && (
        <div className="card understood">
          <p className="small mut">{req.via === 'claude' ? <><Sparkles size={13} aria-hidden="true" /> {t('Orchestrator (Claude) understood', 'ऑर्केस्ट्रेटर (Claude) ने समझा')}</> : t('Orchestrator understood', 'ऑर्केस्ट्रेटर ने समझा')}:</p>
          <div className="tags">
            <span>{t(P.name, P.nameHi)}</span><span>{req.days} {t('days', 'दिन')}</span><span>{req.travellers} {t('travellers', 'यात्री')}</span><span>{inr(req.budget)}</span>
            {req.elders && <span>{t('Elders: slow pace', 'बुज़ुर्ग: धीमी गति')}</span>}{req.wheelchair && <span>{t('Wheelchair', 'व्हीलचेयर')}</span>}{req.kids && <span>{t('Children', 'बच्चे')}</span>}
          </div>
        </div>
      )}

      {agents && (
        <div className="agents">
          {AGENTS.map(a => <div key={a.k} className={'ag ' + agents[a.k].state}><b><i aria-hidden="true" />{t(a.en, a.hi)}</b><small>{agents[a.k].msg}</small></div>)}
        </div>
      )}

      {res && prev && <Diff prev={prev} res={res} />}

      {res && (
        <div className="card result">
          <div className="total">
            <div><small className="mut">{t('Fixed estimated cost', 'तय अनुमानित लागत')}</small><b>{inr(res.total)}</b></div>
            <div className={'target ' + (res.total <= res.target ? 'ok' : 'over')}>
              {res.total <= res.target ? <Check size={16} aria-hidden="true" /> : <TriangleAlert size={16} aria-hidden="true" />}
              {t('Target', 'लक्ष्य')} {inr(res.target)}
            </div>
          </div>
          {res.total > res.target && <p className="warn small">{t('Locked items keep the cost above target. Unlock one item to save more.', 'लॉक की गई चीज़ों के कारण लागत लक्ष्य से ऊपर है। और बचत के लिए कोई चीज़ अनलॉक करें।')}</p>}
          <table className="lines"><tbody>
            {CATS.map(c => (
              <tr key={c.k}>
                <td><small className="mut">{t(c.en, c.hi)}</small><br />{res.sel[c.k].n}{res.sel[c.k].local && <span className="local">{t('Local', 'स्थानीय')}</span>}</td>
                <td className="r">{inr(res.sel[c.k].p)}</td>
                <td className="r"><button className={'lock' + (res.locks[c.k] ? ' on' : '')} onClick={() => toggleLock(c.k)} aria-pressed={!!res.locks[c.k]} aria-label={(res.locks[c.k] ? t('Unlock ', 'अनलॉक ') : t('Lock ', 'लॉक ')) + t(c.en, c.hi)}>{res.locks[c.k] ? <Lock size={16} /> : <LockOpen size={16} />}</button></td>
              </tr>
            ))}
          </tbody></table>
          <p className="small mut">{t('Lock what must not change; everything else is flexible when you negotiate.', 'जो नहीं बदलना चाहिए उसे लॉक करें; बाकी मोलभाव में लचीला है।')}{res.locks.darshan ? ' ' + t('Darshan time is locked.', 'दर्शन समय लॉक है।') : ''}</p>

          <h3>{t('Day-by-day route (least-crowded hours)', 'दिनवार रूट (कम भीड़ का समय)')}</h3>
          {res.itinerary.map((d, i) => (
            <div key={i} className="day">
              <b>{t('Day', 'दिन')} {i + 1}</b>
              <ol>{d.stops.map(x => <li key={x.po.id}><span className="time">{x.label}</span><button className="link" onClick={() => go('place-' + x.po.id)}>{t(x.po.name, x.po.nameHi)}</button><Level v={x.crowd} /></li>)}</ol>
            </div>
          ))}

          <form className="neg" onSubmit={e => { e.preventDefault(); negotiate() }}>
            <label className="lbl" htmlFor="neg">{t('Negotiate with the agents', 'एजेंटों से मोलभाव करें')}</label>
            <textarea id="neg" rows={2} value={neg} onChange={e => setNeg(e.target.value)} />
            <div className="row wrap">
              {[[0.8, '−20%'], [0.67, '−33%']].map(([f, l]) => <button type="button" key={l} className="chipbtn" onClick={() => setNeg(`Bring it to ₹${Math.round(res.total * f / 100) * 100}, keep darshan time`)}>{l}</button>)}
            </div>
            <div className="row">
              <button className="btn ind" disabled={busy}>{t('Negotiate', 'मोलभाव करें')}</button>
              <button type="button" className="btn ghost" onClick={save}><Save size={16} aria-hidden="true" /> {t('Save trip', 'यात्रा सहेजें')}</button>
            </div>
          </form>
        </div>
      )}
      {!agents && <div className="planhint"><Sakha pose="point" h={130} /><p className="mut">{t('Try: "Bring it to ₹10,000, keep darshan time" after your first plan.', 'पहली योजना के बाद कहें: "₹10,000 में करो, दर्शन का समय मत बदलो"।')}</p></div>}
    </div>
  )
}

function Diff({ prev, res }) {
  const { t } = useApp()
  const saved = prev.total - res.total
  const changed = CATS.filter(c => prev.sel[c.k].id !== res.sel[c.k].id)
  return (
    <div className="card diff">
      <div className="sech"><h2>{t('Re-negotiated by agents', 'एजेंटों ने फिर से योजना बनाई')}</h2><b className={saved >= 0 ? 'good' : ''}>{saved >= 0 ? t('Saved ', 'बचत ') + inr(saved) : t('Added ', 'बढ़ा ') + inr(-saved)}</b></div>
      {changed.length ? <ul className="difflist">{changed.map(c => (
        <li key={c.k}><span><s>{prev.sel[c.k].n}</s><ArrowDown size={14} aria-hidden="true" />{res.sel[c.k].n}</span><b className="good">−{inr(prev.sel[c.k].p - res.sel[c.k].p)}</b></li>
      ))}</ul> : <p className="mut">{t('No item could change without breaking a locked constraint.', 'लॉक की गई शर्तें तोड़े बिना कुछ नहीं बदल सका।')}</p>}
      <div className="tags">
        {Object.entries(res.locks).filter(([, v]) => v).map(([k]) => <span key={k} className="locked"><Lock size={12} aria-hidden="true" /> {k === 'darshan' ? t('Darshan time', 'दर्शन समय') : t(CATS.find(c => c.k === k)?.en || k, CATS.find(c => c.k === k)?.hi)}</span>)}
        {res.flex.map(k => <span key={k} className="flex">↕ {t(CATS.find(c => c.k === k)?.en || k, CATS.find(c => c.k === k)?.hi)}</span>)}
      </div>
    </div>
  )
}
