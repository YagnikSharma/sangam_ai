import { useMemo, useState } from 'react'
import { Accessibility, ChevronRight, Box } from 'lucide-react'
import { useApp } from '../store.jsx'
import { PACKS } from '../data/packs.js'
import { FESTIVALS } from '../data/demo.js'
import { crowdAt, bestHour, hourLabel, monthlyFootfall } from '../lib/crowd.js'
import MapView from '../components/MapView.jsx'
import { HourBars, Level, SampleTag } from '../components/ui.jsx'
import { nowHour } from './Home.jsx'
import { go } from '../lib/nav.js'

const MONTHS = ['J', 'F', 'M', 'A', 'M', 'J', 'J', 'A', 'S', 'O', 'N', 'D']

export default function Explore() {
  const { s, t } = useApp()
  const [hour, setHour] = useState(nowHour(s))
  const [stepFree, setStepFree] = useState(false)
  const P = PACKS[s.city]
  const rows = useMemo(() => P.pois.map(po => { const p = { ...po, city: s.city }; return { po: p, v: crowdAt(p, hour) } }).filter(r => !stepFree || r.po.stepFree).sort((a, b) => (b.v || -1) - (a.v || -1)), [P, s.city, hour, stepFree])
  const [sel, setSel] = useState(rows[0]?.po.id)
  const cur = rows.find(r => r.po.id === sel) || rows[0]
  const months = monthlyFootfall(s.city)
  const max = Math.max(...months)
  const fest = FESTIVALS.filter(f => f.city === s.city)

  return (
    <div className="explore">
      <div className="pagehead"><div><h1>{t('Live crowd heat-map', 'लाइव भीड़ हीट-मैप')}</h1><p className="mut">{t('Crowd at every place, and the best time to go.', 'हर स्थान की भीड़ और जाने का सबसे अच्छा समय।')} <SampleTag>{t('Synthetic crowd index', 'नमूना भीड़ सूचकांक')}</SampleTag></p></div></div>

      <MapView points={rows.map(r => ({ id: r.po.id, lat: r.po.lat, lng: r.po.lng, name: t(r.po.name, r.po.nameHi), v: r.v }))} selected={cur?.po.id} onSelect={setSel} label={t('Crowd map of ', 'भीड़ का नक्शा: ') + t(P.name, P.nameHi)} />

      <div className="scrub card">
        <label htmlFor="hr"><b>{hourLabel(hour)}</b> <span className="mut">{hour === nowHour(s) ? t('now', 'अभी') : t('preview', 'पूर्वावलोकन')}</span></label>
        <input id="hr" type="range" min="6" max="22" value={hour} onChange={e => setHour(+e.target.value)} aria-label={t('Time of day', 'दिन का समय')} />
        <div className="legend"><span><i className="d-low" />{t('Low', 'कम')}</span><span><i className="d-mid" />{t('Moderate', 'मध्यम')}</span><span><i className="d-high" />{t('High', 'अधिक')}</span>
          <button className={'chipbtn' + (stepFree ? ' on' : '')} aria-pressed={stepFree} onClick={() => setStepFree(!stepFree)}><Accessibility size={14} aria-hidden="true" /> {t('Step-free only', 'केवल बिना सीढ़ी')}</button></div>
      </div>

      {cur && (
        <div className="card sel">
          <div className="sech"><h2>{t(cur.po.name, cur.po.nameHi)}</h2><Level v={cur.v} /></div>
          <p className="mut small">{cur.po.timings} · {cur.po.fee}{cur.po.stepFree ? ' · ' + t('step-free', 'बिना सीढ़ी') : ''}</p>
          <HourBars po={cur.po} now={hour} best={bestHour(cur.po)} />
          <div className="row">
            <button className="btn" onClick={() => go('place-' + cur.po.id)}>{t('Open place', 'स्थान खोलें')}</button>
            <button className="btn ghost" onClick={() => go('view3d')}><Box size={16} aria-hidden="true" /> 3D</button>
          </div>
        </div>
      )}

      <div className="list">
        {rows.map(({ po, v }) => (
          <button key={po.id} className={'rowbtn' + (po.id === cur?.po.id ? ' on' : '')} onClick={() => setSel(po.id)}>
            <span><b>{t(po.name, po.nameHi)}</b><small>{t('Best', 'सबसे अच्छा')}: {hourLabel(bestHour(po))}</small></span><Level v={v} /><ChevronRight size={18} aria-hidden="true" />
          </button>
        ))}
      </div>

      <section className="card">
        <div className="sech"><h2>{t('Footfall by month', 'महीनेवार भीड़')}</h2><SampleTag>{t('Illustrative', 'उदाहरण')}</SampleTag></div>
        <div className="months">
          {months.map((v, i) => { const f = fest.find(x => x.month === i + 1); return (
            <div key={i} className={'mcol' + (f ? ' peak' : '')} title={`${MONTHS[i]}: ${v}${f ? ' · ' + f.en : ''}`}>
              <i style={{ height: (v / max) * 100 + '%' }} /><span>{MONTHS[i]}</span>
            </div>) })}
        </div>
        <p className="small mut">{fest.map(f => t(f.en, f.hi)).join(' · ')} {t('drive the peaks. The pilot uses real ticketing and gate-counter data.', 'से भीड़ बढ़ती है। पायलट में असली टिकट और गेट-काउंटर डेटा होगा।')}</p>
      </section>
    </div>
  )
}
