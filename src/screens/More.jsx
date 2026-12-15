import { Camera, Siren, Store, Car, ImagePlus, CalendarDays, Landmark, Luggage, UserCog, LayoutDashboard, Box } from 'lucide-react'
import { useApp } from '../store.jsx'
import { Sakha } from '../components/ui.jsx'
import { go } from '../lib/nav.js'

const ITEMS = [
  ['scan', Camera, 'Camera', 'कैमरा', 'Know a place from a photo', 'फ़ोटो से जगह जानें'],
  ['view3d', Box, '3D preview', '3D दृश्य', 'See it before you go', 'जाने से पहले देखें'],
  ['help', Siren, 'Help & SOS', 'मदद और SOS', 'Helplines, facilities, first aid', 'हेल्पलाइन, सुविधाएँ, प्राथमिक उपचार'],
  ['trips', Luggage, 'My trips', 'मेरी यात्राएँ', 'Saved plans', 'सहेजी योजनाएँ'],
  ['market', Store, 'Local marketplace', 'स्थानीय बाज़ार', 'Homestays, guides, artisans', 'होमस्टे, गाइड, कारीगर'],
  ['rides', Car, 'Carpool', 'कारपूल', 'Share a ride between cities', 'शहरों के बीच सवारी साझा करें'],
  ['contribute', ImagePlus, 'Contribute & earn', 'योगदान और इनाम', 'Photos for reward points', 'फ़ोटो दें, अंक पाएँ'],
  ['events', CalendarDays, 'Festivals & events', 'त्योहार और आयोजन', 'Plan around the crowds', 'भीड़ के हिसाब से योजना'],
  ['schemes', Landmark, 'Government schemes', 'सरकारी योजनाएँ', 'Official links only', 'केवल आधिकारिक लिंक'],
  ['profile', UserCog, 'Settings & accessibility', 'सेटिंग्स और सुगमता', 'Language, text size, privacy', 'भाषा, अक्षर आकार, निजता'],
  ['dept', LayoutDashboard, 'Tourism Dept dashboard', 'पर्यटन विभाग डैशबोर्ड', 'For officers', 'अधिकारियों के लिए'],
]

export default function More() {
  const { t } = useApp()
  return (
    <div className="more">
      <div className="pagehead"><div><h1>{t('Everything Sakha can do', 'सखा क्या-क्या कर सकता है')}</h1></div><Sakha pose="thumbs" h={110} /></div>
      <div className="menu">
        {ITEMS.map(([k, Icon, en, hi, sen, shi]) => (
          <button key={k} onClick={() => go(k)} className={k === 'dept' ? 'officer' : ''}><Icon size={22} aria-hidden="true" /><span><b>{t(en, hi)}</b><small>{t(sen, shi)}</small></span></button>
        ))}
      </div>
    </div>
  )
}
