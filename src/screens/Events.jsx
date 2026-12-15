import { useState } from 'react'
import { Users } from 'lucide-react'
import { useApp } from '../store.jsx'
import { PACKS } from '../data/packs.js'
import { FESTIVALS } from '../data/demo.js'
import { Seg } from '../components/ui.jsx'
import { go } from '../lib/nav.js'

export default function Events() {
  const { s, set, t } = useApp()
  const [scope, setScope] = useState('city')
  const m = new Date().getMonth() + 1
  const rows = FESTIVALS.filter(f => scope === 'all' || f.city === s.city).sort((a, b) => ((a.month - m + 12) % 12) - ((b.month - m + 12) % 12))
  const monthName = k => new Date(2026, k - 1, 1).toLocaleString(s.lang === 'hi' ? 'hi-IN' : 'en-IN', { month: 'long' })
  return (
    <div className="events">
      <div className="pagehead"><div><h1>{t('Festivals & events', 'त्योहार और आयोजन')}</h1><p className="mut">{t('Exact dates follow the lunar calendar and change every year: confirm on UP Tourism before you book.', 'सही तारीखें पंचांग के अनुसार हर साल बदलती हैं: बुकिंग से पहले UP Tourism पर पुष्टि करें।')}</p></div></div>
      <Seg value={scope} onChange={setScope} options={[['city', t(PACKS[s.city].name, PACKS[s.city].nameHi)], ['all', t('All of UP', 'पूरा उत्तर प्रदेश')]]} label={t('Show', 'दिखाएँ')} />
      {rows.length ? rows.map(f => (
        <div key={f.id} className="card event">
          <div className="when"><b>{monthName(f.month)}</b><small>{t(PACKS[f.city].name, PACKS[f.city].nameHi)}</small></div>
          <div>
            <h3>{t(f.en, f.hi)}</h3>
            <p className="mut">{t(f.note, f.noteHi)}</p>
            <p className="small"><Users size={14} aria-hidden="true" /> {t('Expected crowd', 'अनुमानित भीड़')}: <b>×{f.crowd}</b> {t('of a normal day (sample)', 'सामान्य दिन की तुलना में (नमूना)')}</p>
            <button className="btn ghost" onClick={() => { set({ city: f.city }); go('plan') }}>{t('Plan around it', 'इसके हिसाब से योजना')}</button>
          </div>
        </div>
      )) : <p className="mut">{t('No festivals listed for this city yet.', 'इस शहर के लिए अभी कोई त्योहार नहीं।')}</p>}
      <p className="small mut"><a href="https://uptourism.gov.in" target="_blank" rel="noopener noreferrer">uptourism.gov.in</a></p>
    </div>
  )
}
