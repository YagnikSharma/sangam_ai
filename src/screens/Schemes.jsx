import { ExternalLink } from 'lucide-react'
import { useApp } from '../store.jsx'
import { Sakha } from '../components/ui.jsx'

// Only official links. Specific schemes are added in the pilot, curated and verified with the Tourism Department.
const LINKS = [
  ['UP Tourism (official)', 'उत्तर प्रदेश पर्यटन (आधिकारिक)', 'https://uptourism.gov.in'],
  ['Ministry of Tourism, Govt of India', 'पर्यटन मंत्रालय, भारत सरकार', 'https://tourism.gov.in'],
  ['Incredible India', 'अतुल्य भारत', 'https://www.incredibleindia.gov.in'],
  ['Archaeological Survey of India', 'भारतीय पुरातत्व सर्वेक्षण', 'https://asi.nic.in'],
]

export default function Schemes() {
  const { t } = useApp()
  return (
    <div className="schemes">
      <div className="pagehead"><div><h1>{t('Government schemes', 'सरकारी योजनाएँ')}</h1></div></div>
      <div className="card soon">
        <Sakha pose="namaste" h={120} />
        <div>
          <h2>{t('Coming in the pilot: curated with the Tourism Department', 'पायलट में: पर्यटन विभाग के साथ तैयार')}</h2>
          <p className="mut">{t('Sakha will list a scheme only when the Department has verified it and given an official link. Until then we show no scheme, so nothing is made up.', 'सखा कोई योजना तभी दिखाएगा जब विभाग ने उसे सत्यापित कर आधिकारिक लिंक दिया हो। तब तक कोई योजना नहीं दिखाई जाती, ताकि कुछ भी गढ़ा न जाए।')}</p>
        </div>
      </div>
      <h2 className="h2pad">{t('Official portals', 'आधिकारिक पोर्टल')}</h2>
      <div className="menu">
        {LINKS.map(([en, hi, url]) => <a key={url} href={url} target="_blank" rel="noopener noreferrer"><ExternalLink size={18} aria-hidden="true" /><span><b>{t(en, hi)}</b><small>{url.replace('https://', '')}</small></span></a>)}
      </div>
    </div>
  )
}
