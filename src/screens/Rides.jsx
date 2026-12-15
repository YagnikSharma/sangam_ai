import { useState } from 'react'
import { ArrowRight, Users } from 'lucide-react'
import { useApp, uid } from '../store.jsx'
import { PACKS } from '../data/packs.js'
import { RIDES } from '../data/demo.js'
import { SampleTag, inr } from '../components/ui.jsx'

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']

export default function Rides() {
  const { s, t, set, toast } = useApp()
  const [show, setShow] = useState(false)
  const [f, setF] = useState({ from: s.city, to: s.city === 'lucknow' ? 'ayodhya' : 'lucknow', day: 'Sat', time: '07:00', seats: 2, price: 400 })
  const all = [...s.rides.map(r => ({ ...r, mine: true })), ...RIDES]
  const rel = all.filter(r => r.from === s.city || r.to === s.city)
  const rest = all.filter(r => !(r.from === s.city || r.to === s.city))
  const name = id => t(PACKS[id].name, PACKS[id].nameHi)

  function post(e) {
    e.preventDefault()
    if (f.from === f.to) { toast(t('Pick two different cities', 'दो अलग शहर चुनें')); return }
    set(x => ({ rides: [{ ...f, id: uid(), by: t('You', 'आप'), car: '' }, ...x.rides] }))
    setShow(false); toast(t('Ride posted on this device', 'सवारी इस डिवाइस पर पोस्ट हुई'))
  }
  function join(r) {
    if (s.joined.includes(r.id)) return
    set(x => ({ joined: [...x.joined, r.id] }))
    toast(t('Seat requested. The driver confirms in the pilot.', 'सीट का अनुरोध भेजा। पायलट में ड्राइवर पुष्टि करेगा।'))
  }
  const Ride = ({ r }) => (
    <div className="card ride">
      <div className="sech"><b>{name(r.from)} <ArrowRight size={14} aria-hidden="true" /> {name(r.to)}</b><b>{inr(r.price)}<small>/{t('seat', 'सीट')}</small></b></div>
      <p className="small mut">{r.day} · {r.time} · <Users size={13} aria-hidden="true" /> {r.seats} {t('seats', 'सीटें')} · {r.by}{r.car ? ' · ' + r.car : ''}</p>
      {!r.mine && <button className="btn ghost" disabled={s.joined.includes(r.id)} onClick={() => join(r)}>{s.joined.includes(r.id) ? t('Requested', 'अनुरोध भेजा') : t('Request a seat', 'सीट माँगें')}</button>}
    </div>
  )
  return (
    <div className="rides">
      <div className="pagehead"><div><h1>{t('Carpool between cities', 'शहरों के बीच कारपूल')}</h1><p className="mut">{t('Share the cost of the road trip; fewer cars at crowded sites.', 'सफ़र का ख़र्च बाँटें; भीड़ वाले स्थलों पर कम गाड़ियाँ।')} <SampleTag>{t('Sample rides', 'नमूना सवारी')}</SampleTag></p></div></div>
      <button className="btn wide" onClick={() => setShow(!show)}>{show ? t('Close', 'बंद करें') : t('Offer a ride', 'सवारी दें')}</button>
      {show && (
        <form className="card grid2f" onSubmit={post}>
          <label>{t('From', 'से')}<select value={f.from} onChange={e => setF({ ...f, from: e.target.value })}>{Object.keys(PACKS).map(id => <option key={id} value={id}>{name(id)}</option>)}</select></label>
          <label>{t('To', 'तक')}<select value={f.to} onChange={e => setF({ ...f, to: e.target.value })}>{Object.keys(PACKS).map(id => <option key={id} value={id}>{name(id)}</option>)}</select></label>
          <label>{t('Day', 'दिन')}<select value={f.day} onChange={e => setF({ ...f, day: e.target.value })}>{DAYS.map(d => <option key={d}>{d}</option>)}</select></label>
          <label>{t('Time', 'समय')}<input type="time" value={f.time} onChange={e => setF({ ...f, time: e.target.value })} /></label>
          <label>{t('Seats', 'सीटें')}<input type="number" min="1" max="6" value={f.seats} onChange={e => setF({ ...f, seats: +e.target.value })} /></label>
          <label>{t('Price per seat (₹)', 'प्रति सीट (₹)')}<input type="number" min="0" step="50" value={f.price} onChange={e => setF({ ...f, price: +e.target.value })} /></label>
          <button className="btn full">{t('Post ride', 'पोस्ट करें')}</button>
        </form>
      )}
      <h2 className="h2pad">{t('To or from ', 'आने-जाने: ')}{name(s.city)}</h2>
      {rel.length ? rel.map(r => <Ride key={r.id} r={r} />) : <p className="mut">{t('No rides yet.', 'अभी कोई सवारी नहीं।')}</p>}
      {rest.length > 0 && <><h2 className="h2pad">{t('Other routes', 'अन्य रास्ते')}</h2>{rest.map(r => <Ride key={r.id} r={r} />)}</>}
    </div>
  )
}
