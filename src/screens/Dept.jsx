import { useState } from 'react'
import { Inbox, Check, X, ShieldCheck } from 'lucide-react'
import { useApp } from '../store.jsx'
import { PACKS, allPois, findPoi } from '../data/packs.js'
import { DASH } from '../data/demo.js'
import { crowdAt, hourLabel } from '../lib/crowd.js'
import { SampleTag } from '../components/ui.jsx'

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
const HOURS = [6, 8, 10, 12, 14, 16, 18, 20]

// one-series horizontal bars (HTML rows with % width; value as text, not colour)
function HBars({ rows, unit = '' }) {
  const max = Math.max(...rows.map(r => r[1]), 1)
  return <div className="hbars">{rows.map(([l, v]) => <div key={l} className="hb" title={`${l}: ${v}${unit}`}><span>{l}</span><i><b style={{ width: (v / max) * 100 + '%' }} /></i><em>{v.toLocaleString('en-IN')}{unit}</em></div>)}</div>
}

export default function Dept() {
  const { s, t, list, put, toast } = useApp()
  const [city, setCity] = useState(s.city)
  const [draft, setDraft] = useState({})
  const log = s.log
  const qs = log.filter(l => l.type === 'q')
  const ok = qs.filter(l => l.ok).length
  const viaClaude = qs.filter(l => l.via === 'claude').length
  const week = DASH.weekQuestions.reduce((a, b) => a + b, 0) + qs.length
  const maxDay = Math.max(...DASH.weekQuestions)
  const norm = q => (q || '').trim().toLowerCase().replace(/[?.!\s]+$/, '')
  const answeredQs = new Set(list('verified').map(v => norm(v.q)))
  const gaps = [...list('gaps'), ...DASH.seedGaps.map((g, i) => ({ ...g, id: 'seed' + i, status: 'open', seed: true }))]
  const seen = new Set()
  const open = gaps.filter(g => g.status !== 'answered' && !answeredQs.has(norm(g.q)) && !seen.has(norm(g.q)) && seen.add(norm(g.q)))
  const pending = list('contrib').filter(c => c.status === 'pending')
  const P = PACKS[city]
  const cityPois = P.pois.map(p => ({ ...p, city }))

  async function answer(g) {
    const d = draft[g.id] || {}
    if (!d.poiId || !(d.answer || '').trim()) { toast(t('Pick a place and write the verified answer', 'स्थान चुनें और सत्यापित उत्तर लिखें')); return }
    await put('verified', { q: g.q, poiId: d.poiId, answer: d.answer.trim(), answerHi: (d.answerHi || '').trim(), gapId: g.id })
    if (!g.seed) await put('gaps', { ...g, status: 'answered' })
    setDraft(x => ({ ...x, [g.id]: undefined }))
    toast(t('Published. Sakha now answers this for every visitor.', 'प्रकाशित। अब सखा हर यात्री को यह उत्तर देगा।'))
  }
  async function moderate(c, status) { await put('contrib', { ...c, status }); toast(status === 'approved' ? t('Approved: points credited', 'स्वीकृत: अंक दिए गए') : t('Rejected', 'अस्वीकृत')) }

  return (
    <div className="dept">
      <div className="pagehead"><div><h1>{t('Tourism Department dashboard', 'पर्यटन विभाग डैशबोर्ड')}</h1><p className="mut">{t('Anonymised. No personal data (DPDP Act 2023). Officer login comes in the pilot.', 'गुमनाम। कोई निजी डेटा नहीं (DPDP अधिनियम 2023)। अधिकारी लॉगिन पायलट में।')} <SampleTag>{t('Sample + live from this device', 'नमूना + इस डिवाइस से लाइव')}</SampleTag></p></div></div>

      <div className="kpis">
        <div><small>{t('Questions this week', 'इस सप्ताह प्रश्न')}</small><b>{week.toLocaleString('en-IN')}</b></div>
        <div><small>{t('Asked in Hindi', 'हिंदी में')}</small><b>{DASH.languages[0][2]}%</b></div>
        <div><small>{t('Open content gaps', 'खुली कमियाँ')}</small><b>{open.length}</b></div>
        <div><small>{t('Photos to review', 'जाँच हेतु फ़ोटो')}</small><b>{pending.length}</b></div>
      </div>

      <section className="card">
        <div className="sech"><h2>{t('Live from this device', 'इस डिवाइस से लाइव')}</h2></div>
        <div className="kpis small">
          <div><small>{t('Questions', 'प्रश्न')}</small><b>{qs.length}</b></div>
          <div><small>{t('Answered from sources', 'स्रोत से उत्तर')}</small><b>{qs.length ? Math.round((ok / qs.length) * 100) + '%' : '–'}</b></div>
          <div><small>{t('Via Claude', 'Claude द्वारा')}</small><b>{viaClaude}</b></div>
          <div><small>{t('SOS / facility taps', 'SOS / सुविधा')}</small><b>{log.filter(l => l.type === 'sos' || l.type === 'facility').length}</b></div>
        </div>
      </section>

      <section className="card">
        <div className="sech"><h2>{t('Questions per day', 'प्रतिदिन प्रश्न')}</h2><SampleTag /></div>
        <div className="vbars">{DASH.weekQuestions.map((v, i) => <div key={i} title={`${DAYS[i]}: ${v}`}><em>{v}</em><i style={{ height: (v / maxDay) * 100 + '%' }} /><span>{DAYS[i]}</span></div>)}</div>
        <p className="small mut">{t('Weekend peak: plan help-desk staff for Saturday.', 'सप्ताहांत पर अधिक: शनिवार को सहायता केंद्र पर स्टाफ़ बढ़ाएँ।')}</p>
      </section>

      <div className="two">
        <section className="card"><h2>{t('Top questions', 'शीर्ष प्रश्न')}</h2><HBars rows={DASH.topQuestions} /></section>
        <section className="card"><h2>{t('Languages', 'भाषाएँ')}</h2><HBars rows={DASH.languages.map(l => [t(l[0], l[1]), l[2]])} unit="%" /></section>
      </div>

      <section className="card">
        <div className="sech"><h2>{t('Crowd peaks by place', 'स्थानवार भीड़')}</h2>
          <select value={city} onChange={e => setCity(e.target.value)} aria-label={t('City', 'शहर')}>{Object.entries(PACKS).map(([id, p]) => <option key={id} value={id}>{t(p.name, p.nameHi)}</option>)}</select></div>
        <div className="scroll">
          <table className="heat">
            <thead><tr><th>{t('Place', 'स्थान')}</th>{HOURS.map(h => <th key={h} title={hourLabel(h)}>{h > 12 ? h - 12 : h}{h >= 12 ? 'p' : 'a'}</th>)}</tr></thead>
            <tbody>{cityPois.map(po => <tr key={po.id}><th>{t(po.name, po.nameHi)}</th>{HOURS.map(h => { const v = crowdAt(po, h); return <td key={h} style={{ '--v': v + '%' }} title={`${po.name}, ${hourLabel(h)}: ${v}`}><span className="sr">{v}</span></td> })}</tr>)}</tbody>
          </table>
        </div>
        <p className="small mut">{t('Darker = more crowded (sample index 0–100). Hover a cell for the value. Pilot: gate counters, ticketing and ICCC feeds.', 'गहरा = अधिक भीड़ (नमूना सूचकांक 0–100)। मान देखने के लिए सेल पर जाएँ। पायलट: गेट काउंटर, टिकट और ICCC डेटा।')}</p>
      </section>

      <section className="card gapq">
        <div className="sech"><h2><Inbox size={18} aria-hidden="true" /> {t('Content-gap queue', 'सामग्री कमी सूची')}</h2><span className="mut">{open.length} {t('open', 'खुले')}</span></div>
        <p className="small mut">{t('Questions Sakha refused to guess. Add a verified answer: the City Pack updates for every visitor at once.', 'वे प्रश्न जिन पर सखा ने अनुमान नहीं लगाया। सत्यापित उत्तर जोड़ें: सिटी पैक तुरंत सबके लिए अपडेट होगा।')}</p>
        {open.length === 0 && <p className="mut">{t('No open gaps. 🎉', 'कोई खुली कमी नहीं। 🎉')}</p>}
        {open.map(g => {
          const d = draft[g.id] || {}
          const gp = PACKS[g.city] || P
          return (
            <div key={g.id} className="gap">
              <p><b>{g.q}</b> <span className={'chip ' + (g.seed ? 'c-belief' : 'c-scripture')}>{g.seed ? t('sample', 'नमूना') : t('live', 'लाइव')}</span> <span className="small mut">{t(gp.name, gp.nameHi)}</span></p>
              <div className="gapform">
                <select value={d.poiId || ''} onChange={e => setDraft(x => ({ ...x, [g.id]: { ...d, poiId: e.target.value } }))} aria-label={t('Place', 'स्थान')}>
                  <option value="">{t('Which place?', 'कौन-सा स्थान?')}</option>
                  {allPois().filter(p => !g.city || p.city === g.city).map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                </select>
                <textarea rows={2} placeholder={t('Verified answer (English)', 'सत्यापित उत्तर (अंग्रेज़ी)')} value={d.answer || ''} onChange={e => setDraft(x => ({ ...x, [g.id]: { ...d, answer: e.target.value } }))} />
                <textarea rows={2} placeholder={t('Verified answer (Hindi, optional)', 'सत्यापित उत्तर (हिंदी, वैकल्पिक)')} value={d.answerHi || ''} onChange={e => setDraft(x => ({ ...x, [g.id]: { ...d, answerHi: e.target.value } }))} />
                <button className="btn" onClick={() => answer(g)}><ShieldCheck size={16} aria-hidden="true" /> {t('Publish verified answer', 'सत्यापित उत्तर प्रकाशित करें')}</button>
              </div>
            </div>
          )
        })}
        {list('verified').length > 0 && <details><summary>{t('Published answers', 'प्रकाशित उत्तर')} ({list('verified').length})</summary>{list('verified').map(v => <p key={v.id} className="small"><b>{v.q}</b> → {findPoi(v.poiId)?.name}: {v.answer}</p>)}</details>}
      </section>

      <section className="card">
        <div className="sech"><h2>{t('Photo moderation', 'फ़ोटो जाँच')}</h2><span className="mut">{pending.length} {t('waiting', 'प्रतीक्षा में')}</span></div>
        {pending.length === 0 && <p className="mut">{t('Nothing to review. Visitors add photos from "Contribute & earn".', 'जाँच के लिए कुछ नहीं। यात्री "योगदान दें" से फ़ोटो जोड़ते हैं।')}</p>}
        <div className="modgrid">{pending.map(c => (
          <figure key={c.id}><img src={c.thumb} alt="" /><figcaption>{findPoi(c.poiId)?.name} · {c.kind === '360' ? '360°' : t('photo', 'फ़ोटो')}
            <span className="row"><button className="btn" onClick={() => moderate(c, 'approved')} aria-label={t('Approve', 'स्वीकृत')}><Check size={16} /></button><button className="btn ghost danger" onClick={() => moderate(c, 'rejected')} aria-label={t('Reject', 'अस्वीकृत')}><X size={16} /></button></span></figcaption></figure>
        ))}</div>
      </section>
    </div>
  )
}
