import { useState } from 'react'
import { ImagePlus, Gift, Clock, CheckCircle2, XCircle } from 'lucide-react'
import { useApp } from '../store.jsx'
import { PACKS, findPoi } from '../data/packs.js'
import { REWARDS } from '../data/demo.js'
import { SampleTag, Sakha } from '../components/ui.jsx'

export const PTS_PER_PHOTO = 20

// small JPEG thumbnail so a contribution fits in one shared record
async function thumbOf(file, max = 520) {
  const url = URL.createObjectURL(file)
  try {
    const img = new Image(); img.src = url; await img.decode()
    const sc = Math.min(1, max / Math.max(img.width, img.height))
    const c = document.createElement('canvas'); c.width = Math.round(img.width * sc); c.height = Math.round(img.height * sc)
    c.getContext('2d').drawImage(img, 0, 0, c.width, c.height)
    return c.toDataURL('image/jpeg', 0.72)
  } finally { URL.revokeObjectURL(url) }
}

export function myPoints(s, list) {
  const mine = new Set(s.contrib.map(c => c.id))
  const earned = list('contrib').filter(c => mine.has(c.id) && c.status === 'approved').length * PTS_PER_PHOTO
  const spent = s.redeemed.reduce((a, r) => a + r.pts, 0)
  return { earned, spent, balance: earned - spent }
}

export default function Contribute() {
  const { s, t, set, list, put, toast, track } = useApp()
  const [poiId, setPoi] = useState(() => { try { const x = sessionStorage.getItem('sangam.contrib'); sessionStorage.removeItem('sangam.contrib'); return x || PACKS[s.city].pois[0].id } catch { return PACKS[s.city].pois[0].id } })
  const [kind, setKind] = useState('photo')
  const [busy, setBusy] = useState(false)
  const mine = new Set(s.contrib.map(c => c.id))
  const my = list('contrib').filter(c => mine.has(c.id))
  const pts = myPoints(s, list)
  const cityOf = id => findPoi(id)?.city || s.city

  async function onFile(e) {
    const f = e.target.files?.[0]; if (!f) return
    if (!f.type.startsWith('image/')) { toast(t('Please choose an image', 'कृपया एक फ़ोटो चुनें')); return }
    setBusy(true)
    try {
      const thumb = await thumbOf(f)
      await put('contrib', { poiId, kind, thumb, status: 'pending', city: cityOf(poiId) })
      track({ type: 'contrib', kind })
      toast(t('Sent for moderation. Points arrive when approved.', 'जाँच के लिए भेजा। स्वीकृत होने पर अंक मिलेंगे।'))
    } catch { toast(t('Could not read that image', 'फ़ोटो पढ़ी नहीं जा सकी')) }
    setBusy(false); e.target.value = ''
  }
  function redeem(r) {
    if (pts.balance < r.pts) return
    set(x => ({ redeemed: [...x.redeemed, { id: r.id + Date.now(), reward: r.id, pts: r.pts, at: Date.now() }] }))
    toast(t('Redeemed. Show this screen at the partner (pilot).', 'रिडीम हुआ। साझेदार को यह स्क्रीन दिखाएँ (पायलट)।'))
  }

  return (
    <div className="contribute">
      <div className="pagehead"><div><h1>{t('Contribute & earn', 'योगदान दें, अंक पाएँ')}</h1><p className="mut">{t('Share photos or 360° shots of places. Every photo is checked by the Department before it goes live.', 'स्थानों की फ़ोटो या 360° फ़ोटो साझा करें। हर फ़ोटो लाइव होने से पहले विभाग द्वारा जाँची जाती है।')}</p></div></div>

      <div className="card points">
        <Sakha pose="thumbs" h={96} />
        <div><small className="mut">{t('Your points', 'आपके अंक')}</small><b>{pts.balance}</b><small className="mut">{PTS_PER_PHOTO} {t('per approved photo', 'प्रति स्वीकृत फ़ोटो')}</small></div>
      </div>

      <div className="card">
        <label className="lbl" htmlFor="cp">{t('Place', 'स्थान')}</label>
        <select id="cp" value={poiId} onChange={e => setPoi(e.target.value)}>
          {Object.entries(PACKS).map(([id, p]) => <optgroup key={id} label={t(p.name, p.nameHi)}>{p.pois.map(po => <option key={po.id} value={po.id}>{t(po.name, po.nameHi)}</option>)}</optgroup>)}
        </select>
        <div className="seg" role="radiogroup" aria-label={t('Photo type', 'फ़ोटो प्रकार')}>
          {[['photo', t('Photo', 'फ़ोटो')], ['360', t('360° photo', '360° फ़ोटो')]].map(([k, l]) => <button key={k} role="radio" aria-checked={kind === k} className={kind === k ? 'on' : ''} onClick={() => setKind(k)}>{l}</button>)}
        </div>
        <label className="btn wide"><ImagePlus size={18} aria-hidden="true" /> {busy ? t('Uploading…', 'भेज रहे हैं…') : t('Choose photo', 'फ़ोटो चुनें')}<input type="file" accept="image/*" onChange={onFile} className="sr" disabled={busy} /></label>
        <p className="small mut">{t('Only places, no faces please. Photos are resized before they leave your device.', 'केवल स्थान, चेहरे नहीं। फ़ोटो भेजने से पहले छोटी की जाती है।')}</p>
      </div>

      {my.length > 0 && (
        <section className="card">
          <h2>{t('Your contributions', 'आपके योगदान')}</h2>
          <div className="mycontrib">{my.map(c => (
            <figure key={c.id}><img src={c.thumb} alt="" /><figcaption>{t(findPoi(c.poiId)?.name || '', findPoi(c.poiId)?.nameHi)}<span className={'st ' + c.status}>{c.status === 'approved' ? <CheckCircle2 size={13} /> : c.status === 'rejected' ? <XCircle size={13} /> : <Clock size={13} />} {c.status === 'approved' ? t('Approved', 'स्वीकृत') : c.status === 'rejected' ? t('Not approved', 'अस्वीकृत') : t('In review', 'जाँच में')}</span></figcaption></figure>
          ))}</div>
        </section>
      )}

      <section className="card">
        <div className="sech"><h2><Gift size={18} aria-hidden="true" /> {t('Rewards', 'इनाम')}</h2><SampleTag>{t('Sample partners', 'नमूना साझेदार')}</SampleTag></div>
        {REWARDS.map(r => (
          <div key={r.id} className="reward"><span>{t(r.en, r.hi)}</span><button className="btn ghost" disabled={pts.balance < r.pts} onClick={() => redeem(r)}>{r.pts} {t('pts', 'अंक')}</button></div>
        ))}
      </section>
    </div>
  )
}
