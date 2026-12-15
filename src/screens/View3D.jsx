import { useState } from 'react'
import { Footprints, ImagePlus } from 'lucide-react'
import { useApp } from '../store.jsx'
import { PACKS } from '../data/packs.js'
import MapView from '../components/MapView.jsx'
import { go } from '../lib/nav.js'

export default function View3D() {
  const { s, t, list } = useApp()
  const P = PACKS[s.city]
  const [sel, setSel] = useState(P.pois[0].id)
  const [mode, setMode] = useState(null)
  const po = P.pois.find(p => p.id === sel) || P.pois[0]
  const photos = list('contrib').filter(c => c.poiId === po.id && c.status === 'approved')
  return (
    <div className="view3d">
      <div className="pagehead"><div><h1>{t('See it before you go', 'जाने से पहले देखें')}</h1><p className="mut">{t('3D city view with an orbit around each place, plus a Street View walk-in.', 'हर स्थान के चारों ओर 3D दृश्य, और Street View से अंदर झाँकें।')}</p></div></div>
      <MapView three height={360} onMode={setMode} points={P.pois.map(p => ({ id: p.id, lat: p.lat, lng: p.lng, name: t(p.name, p.nameHi) }))} selected={po.id} onSelect={setSel} label={t('3D view of ', '3D दृश्य: ') + t(po.name, po.nameHi)} />
      {mode === 'svg' && <p className="small mut note">{t('3D buildings need live map tiles, which this host blocks. Run the app locally or from its web link for full 3D; Street View works everywhere.', '3D इमारतों के लिए लाइव मैप टाइल चाहिए, जो यह होस्ट रोकता है। पूरे 3D के लिए ऐप लोकल या वेब लिंक से चलाएँ; Street View हर जगह चलता है।')}</p>}
      <div className="row wrap">
        <a className="btn" href={`https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=${po.lat},${po.lng}`} target="_blank" rel="noopener noreferrer"><Footprints size={16} aria-hidden="true" /> Street View: {t(po.name, po.nameHi)}</a>
        <button className="btn ghost" onClick={() => { try { sessionStorage.setItem('sangam.contrib', po.id) } catch { /* ignore */ } go('contribute') }}><ImagePlus size={16} aria-hidden="true" /> {t('Add a 360° photo', '360° फ़ोटो जोड़ें')}</button>
      </div>
      {photos.length > 0 && <div className="gallery">{photos.map(p => <img key={p.id} src={p.thumb} alt="" />)}</div>}
      <div className="list">
        {P.pois.map(p => <button key={p.id} className={'rowbtn' + (p.id === po.id ? ' on' : '')} onClick={() => setSel(p.id)}><span><b>{t(p.name, p.nameHi)}</b><small>{p.kind}</small></span></button>)}
      </div>
    </div>
  )
}
