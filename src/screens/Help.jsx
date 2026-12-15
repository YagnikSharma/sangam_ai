import { useState } from 'react'
import { Phone, Copy } from 'lucide-react'
import { useApp } from '../store.jsx'
import { PACKS } from '../data/packs.js'
import { HELPLINES, FACILITY_TYPES, facilities } from '../data/demo.js'
import { km, fmtDist, walkMin } from '../lib/geo.js'
import { SampleTag } from '../components/ui.jsx'

const AID = [
  ['Heat exhaustion', 'लू लगना', 'Move to shade, sip water or ORS, loosen clothing, cool the skin with a wet cloth. Call 108 if the person is confused or faints.', 'छाया में ले जाएँ, पानी या ORS दें, कपड़े ढीले करें, गीले कपड़े से ठंडक दें। भ्रम या बेहोशी हो तो 108 पर कॉल करें।'],
  ['Lost in a crowd', 'भीड़ में बिछड़ना', 'Stay where you are. Go to the nearest police booth or help desk and call 112. Agree on a meeting point with your group before entering busy places.', 'जहाँ हैं वहीं रुकें। नज़दीकी पुलिस बूथ या सहायता केंद्र जाएँ और 112 पर कॉल करें। भीड़ वाली जगह जाने से पहले समूह के साथ मिलने की जगह तय करें।'],
  ['Crowd crush risk', 'भगदड़ का ख़तरा', 'Keep to the edges, keep your arms in front of your chest, move diagonally out of the flow, and do not stop to pick up dropped items.', 'किनारों पर रहें, हाथ छाती के सामने रखें, भीड़ के बहाव से तिरछे बाहर निकलें, गिरी चीज़ उठाने न रुकें।'],
  ['Minor cuts and falls', 'छोटी चोट और गिरना', 'Wash with clean water, press with a clean cloth to stop bleeding, and cover. Seek medical aid for deep cuts or head injuries.', 'साफ़ पानी से धोएँ, साफ़ कपड़े से दबाकर खून रोकें और ढकें। गहरी चोट या सिर की चोट पर चिकित्सा सहायता लें।'],
]

export default function Help() {
  const { s, t, toast, track } = useApp()
  const P = PACKS[s.city]
  const [near, setNear] = useState(P.pois[0].id)
  const po = P.pois.find(p => p.id === near) || P.pois[0]
  const facs = facilities(s.city).map(f => ({ ...f, d: km(po, f) }))
  const msg = t(`I need help. I am near ${po.name}, ${P.name}. (Sent from Sangam AI)`, `मुझे मदद चाहिए। मैं ${po.nameHi}, ${P.nameHi} के पास हूँ। (संगम AI से)`)

  async function copy() { try { await navigator.clipboard.writeText(msg); toast(t('Copied. Paste it in SMS or WhatsApp.', 'कॉपी हो गया। SMS या WhatsApp में भेजें।')) } catch { toast(t('Select the text and copy it', 'टेक्स्ट चुनकर कॉपी करें')) } }

  return (
    <div className="help">
      <div className="pagehead"><div><h1>{t('Help & SOS', 'मदद और SOS')}</h1><p className="mut">{t('One tap to call. Numbers are shown in case calling does not open.', 'एक टैप में कॉल। कॉल न खुले तो नंबर लिखा है।')}</p></div></div>
      <div className="sosgrid">
        {HELPLINES.map(h => (
          <a key={h.num} className={'sosbtn ' + h.tone} href={'tel:' + h.num} onClick={() => track({ type: 'sos', num: h.num })}>
            <Phone size={20} aria-hidden="true" /><b>{h.num}</b><span>{t(h.n, h.hi)}</span>
          </a>
        ))}
      </div>

      <section className="card">
        <label className="lbl" htmlFor="near">{t('I am near', 'मैं यहाँ हूँ')}</label>
        <select id="near" value={near} onChange={e => setNear(e.target.value)}>{P.pois.map(p => <option key={p.id} value={p.id}>{t(p.name, p.nameHi)}</option>)}</select>
        <div className="sharebox"><p>{msg}</p><button className="btn ghost" onClick={copy}><Copy size={16} aria-hidden="true" /> {t('Copy message', 'संदेश कॉपी करें')}</button></div>
      </section>

      <section className="card">
        <div className="sech"><h2>{t('Nearest facilities', 'नज़दीकी सुविधाएँ')}</h2><SampleTag /></div>
        <div className="facgrid">
          {FACILITY_TYPES.map(ft => {
            const best = facs.filter(f => f.type === ft.k).sort((a, b) => a.d - b.d)[0]
            if (!best) return null
            return (
              <button key={ft.k} className="fac" onClick={() => { track({ type: 'facility', k: ft.k }); toast(t(`${ft.en}: ${fmtDist(best.d)}, about ${walkMin(best.d)} min walk`, `${ft.hi}: ${fmtDist(best.d)}, लगभग ${walkMin(best.d)} मिनट पैदल`)) }}>
                <b>{t(ft.en, ft.hi)}</b><span>{fmtDist(best.d)} · {walkMin(best.d)} {t('min', 'मिनट')}</span>
              </button>
            )
          })}
        </div>
      </section>

      <h2 className="h2pad">{t('First aid', 'प्राथमिक उपचार')}</h2>
      {AID.map(a => <details key={a[0]} className="card aid"><summary>{t(a[0], a[1])}</summary><p>{t(a[2], a[3])}</p></details>)}
    </div>
  )
}
