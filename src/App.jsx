import { useEffect, useState, lazy, Suspense } from 'react'
import { House, MessageCircle, Route, Map, LayoutGrid, Siren, Accessibility } from 'lucide-react'
import { useApp } from './store.jsx'
import { PACKS } from './data/packs.js'
import { LOGO } from './components/ui.jsx'
import Onboarding from './screens/Onboarding.jsx'
import Home from './screens/Home.jsx'
import Ask from './screens/Ask.jsx'
import Plan from './screens/Plan.jsx'
import Explore from './screens/Explore.jsx'
import Place from './screens/Place.jsx'
import More from './screens/More.jsx'
import Scan from './screens/Scan.jsx'
import Help from './screens/Help.jsx'
import Market from './screens/Market.jsx'
import Rides from './screens/Rides.jsx'
import Contribute from './screens/Contribute.jsx'
import Events from './screens/Events.jsx'
import Schemes from './screens/Schemes.jsx'
import Trips from './screens/Trips.jsx'
import Profile from './screens/Profile.jsx'
import View3D from './screens/View3D.jsx'
const Dept = lazy(() => import('./screens/Dept.jsx'))

const SCREENS = { home: Home, ask: Ask, plan: Plan, explore: Explore, more: More, scan: Scan, help: Help, market: Market, rides: Rides, contribute: Contribute, events: Events, schemes: Schemes, trips: Trips, profile: Profile, view3d: View3D, dept: Dept }
const NAV = [['home', House, 'Home', 'होम'], ['ask', MessageCircle, 'Ask Sakha', 'सखा'], ['plan', Route, 'Plan', 'योजना'], ['explore', Map, 'Explore', 'घूमें'], ['more', LayoutGrid, 'More', 'और']]
const TAB_OF = { scan: 'more', help: 'more', market: 'more', rides: 'more', contribute: 'more', events: 'more', schemes: 'more', trips: 'more', profile: 'more', dept: 'more', view3d: 'explore', place: 'explore' }

function useHash() {
  const read = () => (location.hash || '').slice(1) || 'home'
  const [h, setH] = useState(read)
  useEffect(() => { const f = () => { setH(read()); window.scrollTo(0, 0) }; addEventListener('hashchange', f); return () => removeEventListener('hashchange', f) }, [])
  return h
}
import { go } from './lib/nav.js'

export default function App() {
  const { s, set, t, toastMsg } = useApp()
  const route = useHash()

  useEffect(() => {
    const r = document.documentElement
    r.lang = s.lang === 'hi' ? 'hi' : 'en'
    r.classList.toggle('large', s.a11y.large)
    r.classList.toggle('hc', s.a11y.contrast)
    r.classList.toggle('calm', s.a11y.calm)
  }, [s.lang, s.a11y])

  if (!s.onboarded) return <Onboarding />

  const [name, arg] = route.startsWith('place-') ? ['place', route.slice(6)] : [route, null]
  const Screen = name === 'place' ? Place : SCREENS[name] || Home
  const tab = TAB_OF[name] || (SCREENS[name] ? name : 'home')

  return (
    <div className="app">
      <a className="skip" href="#main">{t('Skip to content', 'सामग्री पर जाएँ')}</a>
      <header className="top">
        <button className="brand" onClick={() => go('home')} aria-label="Sangam AI home">
          <span className="logo"><img src={LOGO} alt="" /></span>
          <span><b>Sangam AI</b><small>{t('with Sakha', 'सखा के साथ')}</small></span>
        </button>
        <select className="citysel" value={s.city} onChange={e => set({ city: e.target.value })} aria-label={t('City', 'शहर')}>
          {Object.entries(PACKS).map(([id, p]) => <option key={id} value={id}>{t(p.name, p.nameHi)}</option>)}
        </select>
        <button className="tbtn" onClick={() => set({ lang: s.lang === 'hi' ? 'en' : 'hi' })} aria-label={t('Switch to Hindi', 'Switch to English')}>{s.lang === 'hi' ? 'EN' : 'हि'}</button>
        <button className={'tbtn' + (s.a11y.large ? ' on' : '')} onClick={() => set({ a11y: { ...s.a11y, large: !s.a11y.large, contrast: !s.a11y.large, autoRead: !s.a11y.large }, persona: !s.a11y.large ? 'access' : s.persona })} aria-label={t('Accessibility mode', 'सुगम मोड')} aria-pressed={s.a11y.large}><Accessibility size={20} /></button>
        <button className="tbtn sos" onClick={() => go('help')} aria-label={t('Help and SOS', 'मदद और SOS')}><Siren size={20} /></button>
      </header>
      <main id="main" tabIndex={-1}>
        <Suspense fallback={<div className="card">{t('Loading…', 'लोड हो रहा है…')}</div>}>
          <Screen arg={arg} key={route} />
        </Suspense>
      </main>
      <nav className="tabs" aria-label={t('Main', 'मुख्य')}>
        {NAV.map(([k, Icon, en, hi]) => (
          <button key={k} className={tab === k ? 'on' : ''} onClick={() => go(k)} aria-current={tab === k ? 'page' : undefined}>
            <Icon size={22} aria-hidden="true" /><span>{t(en, hi)}</span>
          </button>
        ))}
      </nav>
      {toastMsg && <div className="toast" role="status">{toastMsg}</div>}
    </div>
  )
}
