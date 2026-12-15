import { useState } from 'react'
import { Camera, ImageUp, MapPin, Sparkles, QrCode } from 'lucide-react'
import { useApp } from '../store.jsx'
import { PACKS, allPois, findPoi } from '../data/packs.js'
import { recognise } from '../lib/vision.js'
import { postAI, photoForUpload } from '../lib/claude.js'
import { exifGps, km, fmtDist } from '../lib/geo.js'
import { Prov, Sakha } from '../components/ui.jsx'
import { go } from '../lib/nav.js'

// Camera: recognise a place ONLY from the City Pack catalogue.
// 1) photo GPS (EXIF) -> nearest place within 1.5 km; 2) Claude vision (when offered) -> catalogue id or null;
// 3) otherwise the visitor picks from the list. Never a free-form guess.
export default function Scan() {
  const { s, t, caps, track } = useApp()
  const [img, setImg] = useState(null)
  const [res, setRes] = useState(null)
  const [busy, setBusy] = useState(false)
  const [code, setCode] = useState('')

  async function onFile(e) {
    const f = e.target.files?.[0]
    if (!f) return
    setImg(URL.createObjectURL(f)); setRes(null); setBusy(true)
    let out = null
    const gps = exifGps(await f.arrayBuffer())
    if (gps) {
      const near = allPois().map(p => ({ p, d: km(gps, p) })).sort((a, b) => a.d - b.d)[0]
      if (near && near.d < 1.5) out = { poi: near.p, how: 'gps', note: fmtDist(near.d) }
    }
    if (!out && caps.sample) {
      try {
        const lim = await caps.sample.limits()
        if (lim && lim.images) {
          const r = await recognise(caps.sample, [f])
          out = r.poi ? { poi: r.poi, how: 'claude', note: Math.round(r.confidence * 100) + '%' } : { none: true, how: 'claude', top: r.top }
        }
      } catch { /* fall through */ }
    }
    if (!out && caps.server) {
      try {
        const r = await postAI('scan', { image: await photoForUpload(f) })
        const poi = r.poi && findPoi(r.poi)
        out = poi ? { poi, how: 'claude', note: Math.round((r.confidence || 0) * 100) + '%' } : { none: true, how: 'claude', top: (r.top || []).map(findPoi).filter(Boolean) }
      } catch { /* fall through to manual */ }
    }
    if (!out) out = { none: true, how: 'manual', top: [] }
    track({ type: 'scan', how: out.how, ok: !out.none })
    setRes(out); setBusy(false)
  }

  function byCode(e) {
    e.preventDefault()
    const id = code.trim().toLowerCase().replace(/^sangam-?/, '')
    const p = findPoi(id)
    setRes(p ? { poi: p, how: 'qr' } : { none: true, how: 'qr', top: [] })
  }

  const nearby = PACKS[s.city].pois
  return (
    <div className="scan">
      <div className="pagehead"><div><h1>{t('Camera: know this place', 'कैमरा: यह जगह जानें')}</h1><p className="mut">{t('Point at a monument, or pick a photo. Sakha matches it only against verified City Pack places.', 'किसी स्मारक की फ़ोटो लें या चुनें। सखा केवल सत्यापित सिटी पैक स्थानों से मिलान करता है।')}</p></div></div>

      <label className="drop">
        {img ? <img src={img} alt={t('Your photo', 'आपकी फ़ोटो')} /> : <><Camera size={40} aria-hidden="true" /><b>{t('Take or choose a photo', 'फ़ोटो लें या चुनें')}</b><small>{t('Photos stay on your device', 'फ़ोटो आपके डिवाइस पर रहती है')}</small></>}
        <input type="file" accept="image/*" capture="environment" onChange={onFile} className="sr" />
      </label>
      {img && <label className="btn ghost wide"><ImageUp size={16} aria-hidden="true" /> {t('Try another photo', 'दूसरी फ़ोटो')}<input type="file" accept="image/*" onChange={onFile} className="sr" /></label>}

      {busy && <div className="card"><p>{t('Looking…', 'देख रहा हूँ…')}</p></div>}

      {res && !res.none && (
        <div className="card found">
          <p className="small mut">{res.how === 'gps' ? <><MapPin size={13} aria-hidden="true" /> {t('Matched by photo location', 'फ़ोटो के स्थान से मिलान')} ({res.note})</> : res.how === 'claude' ? <><Sparkles size={13} aria-hidden="true" /> {t('Recognised by Claude from the catalogue', 'Claude ने कैटलॉग से पहचाना')} · {res.note}</> : <><QrCode size={13} aria-hidden="true" /> {t('Matched by site code', 'साइट कोड से मिलान')}</>}</p>
          <h2>{t(res.poi.name, res.poi.nameHi)}</h2>
          <p>{s.lang === 'hi' ? res.poi.chunks[0].h : res.poi.chunks[0].t} <Prov l={res.poi.chunks[0].l} /></p>
          <button className="btn" onClick={() => go('place-' + res.poi.id)}>{t('Full story & crowd', 'पूरी कहानी और भीड़')}</button>
        </div>
      )}

      {res && res.none && (
        <div className="card">
          <div className="row"><Sakha pose="phone" h={90} /><p>{t("I couldn't be sure which place this is, so I won't guess. Pick it below:", 'मैं पक्का नहीं हूँ कि यह कौन-सी जगह है, इसलिए अनुमान नहीं लगाऊँगा। नीचे से चुनें:')}</p></div>
          {!caps.sample && !caps.server && res.how === 'manual' && <p className="small mut">{t('Photo recognition needs the AI service (on in the pilot). Photos with location data are matched on your device.', 'फ़ोटो पहचान के लिए AI सेवा चाहिए (पायलट में चालू)। लोकेशन वाली फ़ोटो डिवाइस पर ही मिलान होती हैं।')}</p>}
          <div className="list">
            {[...(res.top || []), ...nearby.filter(p => !(res.top || []).some(x => x.id === p.id))].map(p => (
              <button key={p.id} className="rowbtn" onClick={() => go('place-' + p.id)}><span><b>{t(p.name, p.nameHi)}</b></span></button>
            ))}
          </div>
        </div>
      )}

      <form className="card" onSubmit={byCode}>
        <label className="lbl" htmlFor="code"><QrCode size={16} aria-hidden="true" /> {t('Code on the site standee', 'स्टैंडी पर लिखा कोड')}</label>
        <div className="row"><input id="code" value={code} onChange={e => setCode(e.target.value)} placeholder="SANGAM-TAJMAHAL" /><button className="btn ind">{t('Open', 'खोलें')}</button></div>
        <p className="small mut">{t('In the pilot, QR standees at each site open the place directly.', 'पायलट में हर स्थल के QR स्टैंडी से सीधा स्थान खुलेगा।')}</p>
      </form>
    </div>
  )
}
