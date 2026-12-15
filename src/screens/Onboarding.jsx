import { useState } from 'react'
import { useApp } from '../store.jsx'
import { PACKS } from '../data/packs.js'
import { Sakha, LOGO } from '../components/ui.jsx'

const WHO = [
  ['quick', 'Just me, keep it short', 'मैं, संक्षेप में'],
  ['pilgrim', 'Pilgrim / darshan first', 'तीर्थयात्री / दर्शन पहले'],
  ['child', 'Travelling with children', 'बच्चों के साथ'],
  ['access', 'With elders or a wheelchair', 'बुज़ुर्गों या व्हीलचेयर के साथ'],
  ['scholar', 'History lover, give me depth', 'इतिहास प्रेमी, विस्तार से'],
]

export default function Onboarding() {
  const { s, set } = useApp()
  const [step, setStep] = useState(0)
  const hi = s.lang === 'hi'
  const t = (en, h) => (hi ? h : en)
  const done = () => { set({ onboarded: true }); location.hash = 'home' }
  return (
    <div className="onb">
      <div className="onbtop"><span className="logo"><img src={LOGO} alt="" /></span><b>Sangam AI</b></div>
      <Sakha pose={step === 0 ? 'namaste' : step === 1 ? 'point' : 'phone'} h={190} />
      {step === 0 && <>
        <h1>{t('Namaste! I am Sakha.', 'नमस्ते! मैं सखा हूँ।')}</h1>
        <p>{t('Your companion for Uttar Pradesh: stories, trip plans, crowd times and help, in your language.', 'उत्तर प्रदेश में आपका साथी: कहानियाँ, यात्रा योजना, भीड़ का समय और मदद, आपकी भाषा में।')}</p>
        <div className="choices">
          <button className={!hi ? 'on' : ''} onClick={() => set({ lang: 'en' })}>English</button>
          <button className={hi ? 'on' : ''} onClick={() => set({ lang: 'hi' })}>हिंदी</button>
        </div>
      </>}
      {step === 1 && <>
        <h1>{t('Who is travelling?', 'कौन यात्रा कर रहा है?')}</h1>
        <div className="choices col">
          {WHO.map(([k, en, h]) => <button key={k} className={s.persona === k ? 'on' : ''} onClick={() => set({ persona: k, a11y: { ...s.a11y, large: k === 'access', autoRead: k === 'access' } })}>{t(en, h)}</button>)}
        </div>
      </>}
      {step === 2 && <>
        <h1>{t('Where are you going?', 'आप कहाँ जा रहे हैं?')}</h1>
        <div className="choices grid">
          {Object.entries(PACKS).map(([id, p]) => <button key={id} className={s.city === id ? 'on' : ''} onClick={() => set({ city: id })}>{t(p.name, p.nameHi)}<small>{p.pois.length} {t('places', 'स्थान')}</small></button>)}
        </div>
        <p className="mut small">{t('No login. No personal data is collected. Settings stay on this device.', 'कोई लॉगिन नहीं। कोई निजी डेटा नहीं लिया जाता। सेटिंग्स इसी डिवाइस पर रहती हैं।')}</p>
      </>}
      <div className="onbnav">
        {step > 0 ? <button className="btn ghost" onClick={() => setStep(step - 1)}>{t('Back', 'पीछे')}</button> : <button className="btn ghost" onClick={done}>{t('Skip', 'छोड़ें')}</button>}
        <div className="dots" aria-hidden="true">{[0, 1, 2].map(i => <i key={i} className={i === step ? 'on' : ''} />)}</div>
        <button className="btn" onClick={() => (step < 2 ? setStep(step + 1) : done())}>{step < 2 ? t('Next', 'आगे') : t('Start', 'शुरू करें')}</button>
      </div>
    </div>
  )
}
