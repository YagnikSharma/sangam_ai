import { useState } from 'react'
import { Volume2, MessageCircle, Footprints, Camera, Clock, Ticket, Accessibility, ArrowLeft } from 'lucide-react'
import { useApp } from '../store.jsx'
import { PACKS, findPoi } from '../data/packs.js'
import { FACILITY_TYPES, facilities } from '../data/demo.js'
import { crowdAt, bestHour, hourLabel } from '../lib/crowd.js'
import { srcOf } from '../lib/engine.js'
import { browserSpeak } from '../lib/claude.js'
import { km, fmtDist, walkMin } from '../lib/geo.js'
import MapView from '../components/MapView.jsx'
import { HourBars, Level, Prov, SampleTag, Empty } from '../components/ui.jsx'
import { nowHour } from './Home.jsx'
import { go } from '../lib/nav.js'

export default function Place({ arg }) {
  const { s, t, caps, list, set } = useApp()
  const [speaking, setSpeaking] = useState(false)
  const po = findPoi(arg)
  if (!po) return <Empty pose="point">{t('Place not found.', 'स्थान नहीं मिला।')} <button className="link" onClick={() => go('explore')}>{t('Explore places', 'स्थान देखें')}</button></Empty>
  const P = PACKS[po.city]
  const h = nowHour(s)
  const v = crowdAt(po, h)
  const facs = facilities(po.city).filter(f => f.near === po.id).map(f => ({ ...f, d: km(po, f) })).sort((a, b) => a.d - b.d)
  const photos = list('contrib').filter(c => c.poiId === po.id && c.status === 'approved')
  const story = po.chunks.map(c => (s.lang === 'hi' ? c.h : c.t)).join(' ')

  async function read() {
    if (speaking) { try { caps.tts ? caps.tts.stop() : speechSynthesis.cancel() } catch { /* ignore */ } setSpeaking(false); return }
    setSpeaking(true)
    const text = `${t(po.name, po.nameHi)}. ${story}`
    if (caps.tts) { try { await caps.tts.speak(text, { language: s.lang }) } catch { browserSpeak(text, s.lang) } setSpeaking(false) }
    else { browserSpeak(text, s.lang); setTimeout(() => setSpeaking(false), 5000) }
  }
  function askAbout() { try { sessionStorage.setItem('sangam.prefill', `${po.name}`) } catch { /* ignore */ } if (s.city !== po.city) set({ city: po.city }); go('ask') }

  return (
    <div className="place">
      <button className="back" onClick={() => history.length > 1 ? history.back() : go('explore')}><ArrowLeft size={18} aria-hidden="true" /> {t('Back', 'पीछे')}</button>
      <div className="placehead">
        <p className="kick">{t(P.name, P.nameHi)} · {po.kind}</p>
        <h1>{t(po.name, po.nameHi)}</h1>
        <div className="row wrap"><Level v={v} /><span className="mut small">{t('Best time today', 'आज सबसे अच्छा समय')}: <b>{hourLabel(bestHour(po))}</b></span></div>
      </div>

      <div className="facts">
        <div><Clock size={18} aria-hidden="true" /><span><small>{t('Timings (indicative)', 'समय (संकेतात्मक)')}</small>{po.timings}</span></div>
        <div><Ticket size={18} aria-hidden="true" /><span><small>{t('Entry', 'प्रवेश')}</small>{po.fee}</span></div>
        <div><Accessibility size={18} aria-hidden="true" /><span><small>{t('Access', 'पहुँच')}</small>{po.stepFree ? t('Step-free entry', 'बिना सीढ़ी प्रवेश') : t('Steps at entrance', 'प्रवेश पर सीढ़ियाँ')}</span></div>
      </div>

      <section className="card story">
        <div className="sech"><h2>{t('Story', 'कहानी')}</h2><button className="chipbtn" onClick={read} aria-pressed={speaking}><Volume2 size={14} aria-hidden="true" /> {speaking ? t('Stop', 'रोकें') : t('Read aloud', 'सुनें')}</button></div>
        {po.chunks.map((c, i) => (
          <div key={i} className="segm"><p>{s.lang === 'hi' ? c.h : c.t} <Prov l={c.l} /></p><p className="src">{t('Source', 'स्रोत')}: <a href={srcOf(c.s).url} target="_blank" rel="noopener noreferrer">{srcOf(c.s).title}</a></p></div>
        ))}
        <div className="row wrap">
          <button className="btn" onClick={askAbout}><MessageCircle size={16} aria-hidden="true" /> {t('Ask Sakha about it', 'सखा से पूछें')}</button>
          <a className="btn ghost" href={`https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=${po.lat},${po.lng}`} target="_blank" rel="noopener noreferrer"><Footprints size={16} aria-hidden="true" /> Street View</a>
          <button className="btn ghost" onClick={() => { try { sessionStorage.setItem('sangam.contrib', po.id) } catch { /* ignore */ } go('contribute') }}><Camera size={16} aria-hidden="true" /> {t('Add a photo', 'फ़ोटो जोड़ें')}</button>
        </div>
      </section>

      <section className="card">
        <div className="sech"><h2>{t('Crowd today', 'आज की भीड़')}</h2><SampleTag /></div>
        <HourBars po={po} now={h} best={bestHour(po)} />
      </section>

      <section className="card">
        <div className="sech"><h2>{t('Nearby facilities', 'नज़दीकी सुविधाएँ')}</h2><SampleTag /></div>
        <MapView height={220} points={[{ id: po.id, lat: po.lat, lng: po.lng, name: t(po.name, po.nameHi) }]} selected={po.id} extra={facs.map(f => ({ id: f.id, lat: f.lat, lng: f.lng, label: f.type, color: f.type === 'medical' ? '#c0392b' : f.type === 'police' ? '#1E1B4B' : '#0E7C86' }))} label={t('Facilities near ', 'सुविधाएँ: ') + po.name} />
        <ul className="faclist">
          {facs.map(f => { const ft = FACILITY_TYPES.find(x => x.k === f.type); return <li key={f.id}><b>{t(ft.en, ft.hi)}</b><span>{fmtDist(f.d)} · {walkMin(f.d)} {t('min walk', 'मिनट पैदल')}</span></li> })}
        </ul>
      </section>

      {photos.length > 0 && (
        <section className="card">
          <h2>{t('Visitor photos (moderated)', 'यात्रियों की फ़ोटो (जाँची गई)')}</h2>
          <div className="gallery">{photos.map(p => <img key={p.id} src={p.thumb} alt={t('Visitor photo of ', 'यात्री फ़ोटो: ') + po.name} />)}</div>
        </section>
      )}
    </div>
  )
}
