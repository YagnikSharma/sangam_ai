import { useState } from 'react'
import { BadgeCheck, Star } from 'lucide-react'
import { useApp, uid } from '../store.jsx'
import { PACKS } from '../data/packs.js'
import { LISTINGS } from '../data/demo.js'
import { SampleTag, Seg, inr } from '../components/ui.jsx'

const TYPES = [['all', 'All', 'सभी'], ['homestay', 'Homestays', 'होमस्टे'], ['guide', 'Guides', 'गाइड'], ['artisan', 'Artisans', 'कारीगर']]

export default function Market() {
  const { s, t, set, toast, track } = useApp()
  const [type, setType] = useState('all')
  const [open, setOpen] = useState(null)
  const [form, setForm] = useState({ date: '', people: 2, note: '' })
  const items = LISTINGS.filter(l => l.city === s.city && (type === 'all' || l.type === type))
  const others = LISTINGS.filter(l => l.city !== s.city && (type === 'all' || l.type === type)).slice(0, 3)

  function enquire(e, l) {
    e.preventDefault()
    set(x => ({ enquiries: [{ id: uid(), at: Date.now(), listing: l.id, name: l.name, ...form }, ...x.enquiries] }))
    track({ type: 'enquiry', kind: l.type })
    setOpen(null); toast(t('Enquiry saved. In the pilot it goes to the partner.', 'पूछताछ सहेजी गई। पायलट में यह साझेदार को जाएगी।'))
  }

  const Card = ({ l }) => (
    <div className="card listing">
      <div className="sech"><h3>{t(l.name, l.nameHi)}</h3><b>{inr(l.price)}<small>/{l.unit}</small></b></div>
      <p className="small mut">{t(PACKS[l.city].name, PACKS[l.city].nameHi)} · <Star size={13} aria-hidden="true" /> {l.rating.toFixed(1)} {l.verified && <span className="verified"><BadgeCheck size={14} aria-hidden="true" /> {t('Verified by Dept (concept)', 'विभाग सत्यापित (अवधारणा)')}</span>}</p>
      <div className="tags">{l.tags.map(x => <span key={x}>{x}</span>)}</div>
      {open === l.id ? (
        <form className="enq" onSubmit={e => enquire(e, l)}>
          <label>{t('Date', 'तारीख')}<input type="date" required value={form.date} onChange={e => setForm({ ...form, date: e.target.value })} /></label>
          <label>{t('People', 'लोग')}<input type="number" min="1" max="20" value={form.people} onChange={e => setForm({ ...form, people: +e.target.value })} /></label>
          <label className="full">{t('Message (optional)', 'संदेश (वैकल्पिक)')}<input value={form.note} onChange={e => setForm({ ...form, note: e.target.value })} /></label>
          <div className="row"><button className="btn">{t('Send enquiry', 'पूछताछ भेजें')}</button><button type="button" className="btn ghost" onClick={() => setOpen(null)}>{t('Cancel', 'रद्द')}</button></div>
          <p className="small mut">{t('No payment in the prototype.', 'प्रोटोटाइप में कोई भुगतान नहीं।')}</p>
        </form>
      ) : <button className="btn ghost" onClick={() => setOpen(l.id)}>{t('Enquire', 'पूछताछ करें')}</button>}
    </div>
  )

  return (
    <div className="market">
      <div className="pagehead"><div><h1>{t('Local marketplace', 'स्थानीय बाज़ार')}</h1><p className="mut">{t('Homestays, local guides and artisans, ranked next to the usual hotels.', 'होमस्टे, स्थानीय गाइड और कारीगर, बड़े होटलों के बराबर दिखाए जाते हैं।')} <SampleTag>{t('Sample listings', 'नमूना लिस्टिंग')}</SampleTag></p></div></div>
      <Seg value={type} onChange={setType} options={TYPES.map(([k, en, hi]) => [k, t(en, hi)])} label={t('Type', 'प्रकार')} />
      {items.length ? items.map(l => <Card key={l.id} l={l} />) : <p className="mut">{t('No listings of this type here yet.', 'यहाँ अभी इस प्रकार की लिस्टिंग नहीं है।')}</p>}
      {others.length > 0 && <><h2 className="h2pad">{t('In other cities', 'दूसरे शहरों में')}</h2>{others.map(l => <Card key={l.id} l={l} />)}</>}
      {s.enquiries.length > 0 && <p className="small mut">{t('Your enquiries', 'आपकी पूछताछ')}: {s.enquiries.length}</p>}
    </div>
  )
}
