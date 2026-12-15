import { useState } from 'react'
import { useApp } from '../store.jsx'
import { LABELS } from '../lib/engine.js'
import { LEVEL_TXT, crowdAt, hourLabel, level } from '../lib/crowd.js'
import point from '../assets/sakha_point.webp'
import phone from '../assets/sakha_phone.webp'
import thumbs from '../assets/sakha_thumbs.webp'
import namaste from '../assets/sakha_namaste.webp'
import backpack from '../assets/sakha_backpack.webp'
import logo from '../assets/logo_mark.webp'

const POSES = { point, phone, thumbs, namaste, backpack }
export const LOGO = logo

// Sakha at its true proportions: only height is set, width follows.
export function Sakha({ pose = 'namaste', h = 120, className = '' }) {
  return <img src={POSES[pose]} alt="Sakha" className={'sakha ' + className} style={{ height: h, width: 'auto' }} />
}

export function Prov({ l }) { const { t } = useApp(); const x = LABELS[l] || LABELS.info; return <span className={'chip c-' + l}>{t(x[0], x[1])}</span> }
export function SampleTag({ children }) { const { t } = useApp(); return <span className="sample">{children || t('Sample data', 'नमूना डेटा')}</span> }

export function Level({ v }) {
  const { t } = useApp(); const l = level(v)
  return <span className={'lvl l-' + l}><i aria-hidden="true" />{t(...LEVEL_TXT[l])}{v > 0 ? ' · ' + v : ''}</span>
}

// Hour-by-hour crowd bars for one place (single series: one hue; now + best marked with labels, not colour alone)
export function HourBars({ po, date = new Date(), now, best }) {
  const { t } = useApp()
  const [tip, setTip] = useState(null)
  const hours = Array.from({ length: 17 }, (_, i) => i + 6)
  return (
    <div className="hourbars">
      <div className="bars" onMouseLeave={() => setTip(null)}>
        {hours.map(h => {
          const v = crowdAt(po, h, date)
          return (
            <button key={h} className={'bar' + (h === now ? ' now' : '') + (h === best ? ' best' : '') + (v === 0 ? ' closed' : '')} style={{ '--h': (v || 100) + '%' }}
              onMouseEnter={() => setTip({ h, v })} onFocus={() => setTip({ h, v })} aria-label={`${hourLabel(h)}: ${v || 'closed'}`}>
              <i />
            </button>
          )
        })}
        {tip && <div className="tip" style={{ left: `${((tip.h - 6) / 16) * 100}%` }}>{hourLabel(tip.h)} · {tip.v || t('closed', 'बंद')}</div>}
      </div>
      <div className="axis"><span>6 am</span><span>12 pm</span><span>6 pm</span><span>10 pm</span></div>
      <div className="mut small">
        {now != null && <span className="key"><i className="k-now" />{t('Now', 'अभी')}</span>}
        <span className="key"><i className="k-closed" />{t('Closed', 'बंद')}</span>{best != null && <span className="key"><i className="k-best" />{t('Best time', 'सबसे अच्छा समय')}: {hourLabel(best)}</span>}
      </div>
    </div>
  )
}

export function Empty({ pose = 'thumbs', children }) {
  return <div className="empty"><Sakha pose={pose} h={110} /><div>{children}</div></div>
}

export function Section({ title, right, children }) {
  return <section className="sec"><div className="sech"><h2>{title}</h2>{right}</div>{children}</section>
}

export function Seg({ value, onChange, options, label }) {
  return (
    <div className="seg" role="radiogroup" aria-label={label}>
      {options.map(([v, txt]) => <button key={v} role="radio" aria-checked={value === v} className={value === v ? 'on' : ''} onClick={() => onChange(v)}>{txt}</button>)}
    </div>
  )
}

export const inr = n => '₹' + Math.round(n).toLocaleString('en-IN')
