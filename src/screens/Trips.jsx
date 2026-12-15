import { Copy, Trash2 } from 'lucide-react'
import { useApp } from '../store.jsx'
import { PACKS } from '../data/packs.js'
import { CATS } from '../lib/planner.js'
import { Empty, inr } from '../components/ui.jsx'
import { go } from '../lib/nav.js'

export default function Trips() {
  const { s, set, t, toast } = useApp()
  function text(tr) {
    const P = PACKS[tr.req.city]
    return [`Sangam AI trip: ${P.name}, ${tr.req.days} days, ${tr.req.travellers} travellers`, `Fixed estimated cost: ${inr(tr.total)} (sample prices)`,
      ...CATS.map(c => `${c.en}: ${tr.sel[c.k].n} (${inr(tr.sel[c.k].p)})`),
      ...tr.days.map((d, i) => `Day ${i + 1}: ` + d.map(x => `${x.label} ${x.name}`).join(' → '))].join('\n')
  }
  async function copy(tr) { try { await navigator.clipboard.writeText(text(tr)); toast(t('Trip copied', 'यात्रा कॉपी हुई')) } catch { toast(t('Copy not allowed here', 'यहाँ कॉपी की अनुमति नहीं')) } }
  if (!s.trips.length) return <Empty pose="point">{t('No saved trips yet.', 'अभी कोई सहेजी यात्रा नहीं।')} <button className="link" onClick={() => go('plan')}>{t('Plan one with Sakha', 'सखा के साथ योजना बनाएँ')}</button></Empty>
  return (
    <div className="trips">
      <div className="pagehead"><div><h1>{t('My trips', 'मेरी यात्राएँ')}</h1><p className="mut">{t('Saved on this device only.', 'केवल इसी डिवाइस पर सहेजी गई।')}</p></div></div>
      {s.trips.map(tr => (
        <div key={tr.id} className="card trip">
          <div className="sech"><h2>{t(PACKS[tr.req.city].name, PACKS[tr.req.city].nameHi)}</h2><b>{inr(tr.total)}</b></div>
          <p className="mut small">{tr.req.days} {t('days', 'दिन')} · {tr.req.travellers} {t('travellers', 'यात्री')} · {new Date(tr.at).toLocaleDateString(s.lang === 'hi' ? 'hi-IN' : 'en-IN')}</p>
          {tr.days.map((d, i) => <p key={i}><b>{t('Day', 'दिन')} {i + 1}:</b> {d.map(x => `${x.label} ${t(x.name, x.nameHi)}`).join(' → ')}</p>)}
          <div className="row">
            <button className="btn ghost" onClick={() => copy(tr)}><Copy size={16} aria-hidden="true" /> {t('Copy', 'कॉपी')}</button>
            <button className="btn ghost danger" onClick={() => set(x => ({ trips: x.trips.filter(y => y.id !== tr.id) }))}><Trash2 size={16} aria-hidden="true" /> {t('Delete', 'हटाएँ')}</button>
          </div>
        </div>
      ))}
    </div>
  )
}
