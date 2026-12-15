import { MessageCircle, Camera, Route, Flame, Siren, Store, CalendarDays, Box } from 'lucide-react'
import { useApp } from '../store.jsx'
import { PACKS } from '../data/packs.js'
import { FESTIVALS } from '../data/demo.js'
import { crowdAt, bestHour, hourLabel } from '../lib/crowd.js'
import { Sakha, Level, SampleTag, inr } from '../components/ui.jsx'
import { go } from '../lib/nav.js'

const ACTIONS = [
  ['ask', MessageCircle, 'Ask Sakha', 'सखा से पूछें', 'Voice or text', 'बोलें या लिखें'],
  ['scan', Camera, 'Camera', 'कैमरा', 'Know this place', 'यह जगह जानें'],
  ['plan', Route, 'Plan a trip', 'यात्रा योजना', '6 AI agents', '6 AI एजेंट'],
  ['explore', Flame, 'Crowd now', 'अभी भीड़', 'Best time to go', 'सही समय'],
  ['view3d', Box, '3D preview', '3D दृश्य', 'See before you go', 'जाने से पहले देखें'],
  ['market', Store, 'Local stays & crafts', 'स्थानीय ठहराव व शिल्प', 'Homestays, guides', 'होमस्टे, गाइड'],
  ['events', CalendarDays, 'Festivals', 'त्योहार', 'Plan around crowds', 'भीड़ के हिसाब से'],
  ['help', Siren, 'Help & SOS', 'मदद और SOS', '112 · 108 · 1363', '112 · 108 · 1363'],
]

export function nowHour(s) { const h = s.demoHour ?? new Date().getHours(); return Math.min(22, Math.max(6, h)) }

export default function Home() {
  const { s, t } = useApp()
  const P = PACKS[s.city]
  const h = nowHour(s)
  const ranked = P.pois.map(po => ({ po: { ...po, city: s.city }, v: crowdAt({ ...po, city: s.city }, h) })).sort((a, b) => a.v - b.v)
  const calm = ranked.filter(r => r.v > 0).slice(0, 3)
  const busy = ranked[ranked.length - 1].v > 0 ? ranked[ranked.length - 1] : ranked.filter(r => r.v > 0).pop() || ranked[0]
  const month = new Date().getMonth() + 1
  const fest = FESTIVALS.filter(f => f.city === s.city).sort((a, b) => ((a.month - month + 12) % 12) - ((b.month - month + 12) % 12))[0]
  const trip = s.trips[0]
  const hello = h < 12 ? t('Good morning', 'सुप्रभात') : h < 17 ? t('Good afternoon', 'नमस्कार') : t('Good evening', 'शुभ संध्या')

  return (
    <div className="home">
      <section className="hero">
        <div>
          <p className="kick">{hello} · {t(P.name, P.nameHi)}</p>
          <h1>{t('Where shall we go today?', 'आज कहाँ चलें?')}</h1>
          <button className="askbar" onClick={() => go('ask')}><MessageCircle size={20} aria-hidden="true" />{t('Ask Sakha anything about ', 'सखा से पूछें: ')}{t(P.name, P.nameHi)}</button>
        </div>
        <Sakha pose="point" h={170} className="herosakha" />
      </section>

      <div className="actions">
        {ACTIONS.map(([k, Icon, en, hi, sen, shi]) => (
          <button key={k} onClick={() => go(k)} className={k === 'help' ? 'act sos' : 'act'}>
            <Icon size={24} aria-hidden="true" /><b>{t(en, hi)}</b><small>{t(sen, shi)}</small>
          </button>
        ))}
      </div>

      <section className="card">
        <div className="sech"><h2>{t('Calm right now', 'अभी कम भीड़')}</h2><SampleTag>{t('Sample crowd', 'नमूना भीड़')} · {hourLabel(h)}</SampleTag></div>
        {calm.map(({ po, v }) => (
          <button key={po.id} className="rowbtn" onClick={() => go('place-' + po.id)}>
            <span><b>{t(po.name, po.nameHi)}</b><small>{t('Best today', 'आज सबसे अच्छा')}: {hourLabel(bestHour(po))}</small></span><Level v={v} />
          </button>
        ))}
        <p className="mut small">{t('Busiest now', 'अभी सबसे ज़्यादा भीड़')}: <b>{t(busy.po.name, busy.po.nameHi)}</b> · {t('go at', 'जाएँ')} {hourLabel(bestHour(busy.po))}</p>
      </section>

      {trip && (
        <section className="card tripcard" onClick={() => go('trips')} role="button" tabIndex={0}>
          <div className="sech"><h2>{t('Your trip', 'आपकी यात्रा')}</h2><b>{inr(trip.total)}</b></div>
          <p className="mut">{t(PACKS[trip.req.city].name, PACKS[trip.req.city].nameHi)} · {trip.req.days} {t('days', 'दिन')} · {trip.req.travellers} {t('travellers', 'यात्री')}</p>
        </section>
      )}

      {fest && (
        <section className="card fest" onClick={() => go('events')} role="button" tabIndex={0}>
          <div className="sech"><h2>{t(fest.en, fest.hi)}</h2><span className="mut">{new Date(2026, fest.month - 1, 1).toLocaleString(s.lang === 'hi' ? 'hi-IN' : 'en-IN', { month: 'long' })}</span></div>
          <p className="mut">{t(fest.note, fest.noteHi)}</p>
        </section>
      )}
    </div>
  )
}
