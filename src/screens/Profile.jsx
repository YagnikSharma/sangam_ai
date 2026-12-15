import { useApp, resetDemo } from '../store.jsx'
import { PERSONAS } from '../lib/engine.js'
import { hourLabel } from '../lib/crowd.js'
import { Seg } from '../components/ui.jsx'

function Toggle({ on, onChange, label, hint }) {
  return (
    <label className="toggle">
      <span><b>{label}</b>{hint && <small>{hint}</small>}</span>
      <input type="checkbox" role="switch" checked={on} onChange={e => onChange(e.target.checked)} />
    </label>
  )
}

export default function Profile() {
  const { s, set, t, caps } = useApp()
  const a = s.a11y
  const A = (k, v) => set({ a11y: { ...a, [k]: v } })
  const on = x => (x ? t('On', 'चालू') : t('Not offered here', 'यहाँ उपलब्ध नहीं'))
  return (
    <div className="profile">
      <div className="pagehead"><div><h1>{t('Settings & accessibility', 'सेटिंग्स और सुगमता')}</h1></div></div>
      <section className="card">
        <h2>{t('Language', 'भाषा')}</h2>
        <Seg value={s.lang} onChange={v => set({ lang: v })} options={[['en', 'English'], ['hi', 'हिंदी']]} label={t('Language', 'भाषा')} />
        <p className="small mut">{t('Braj Bhasha, Awadhi and Bhojpuri voices come in the pilot through BHASHINI.', 'ब्रज भाषा, अवधी और भोजपुरी आवाज़ें पायलट में BHASHINI से आएँगी।')}</p>
      </section>
      <section className="card">
        <h2>{t('How Sakha answers', 'सखा कैसे उत्तर दे')}</h2>
        <Seg value={s.persona} onChange={v => set({ persona: v })} options={Object.entries(PERSONAS).map(([k, v]) => [k, t(v[0], v[1])])} label={t('Answer style', 'उत्तर शैली')} />
      </section>
      <section className="card">
        <h2>{t('Accessibility', 'सुगमता')}</h2>
        <Toggle on={a.large} onChange={v => A('large', v)} label={t('Large text', 'बड़े अक्षर')} />
        <Toggle on={a.contrast} onChange={v => A('contrast', v)} label={t('High contrast', 'उच्च कंट्रास्ट')} />
        <Toggle on={a.calm} onChange={v => A('calm', v)} label={t('Reduce motion', 'कम एनिमेशन')} />
        <Toggle on={a.autoRead} onChange={v => A('autoRead', v)} label={t('Read answers aloud', 'उत्तर बोलकर सुनाएँ')} hint={t('Every answer is spoken automatically', 'हर उत्तर अपने-आप सुनाया जाएगा')} />
      </section>
      <section className="card">
        <h2>{t('Demo time', 'डेमो समय')}</h2>
        <p className="small mut">{t('Crowd screens use the current hour. Pick an hour to demo another time of day.', 'भीड़ वाली स्क्रीन अभी का समय लेती हैं। दूसरा समय दिखाने के लिए घंटा चुनें।')}</p>
        <select value={s.demoHour ?? ''} onChange={e => set({ demoHour: e.target.value === '' ? null : +e.target.value })} aria-label={t('Demo hour', 'डेमो घंटा')}>
          <option value="">{t('Live (current time)', 'लाइव (अभी का समय)')}</option>
          {Array.from({ length: 17 }, (_, i) => i + 6).map(h => <option key={h} value={h}>{hourLabel(h)}</option>)}
        </select>
      </section>
      <section className="card">
        <h2>{t('AI services on this page', 'इस पेज पर AI सेवाएँ')}</h2>
        <ul className="caps">
          <li><b>{t('Claude answers & photo recognition', 'Claude उत्तर और फ़ोटो पहचान')}</b><span>{caps.server ? t('On (server', 'चालू (सर्वर') + ' · ' + caps.server.model + ')' : on(caps.sample)}</span></li>
          <li><b>{t('Voice input', 'आवाज़ से पूछना')}</b><span>{on(caps.dictation || (typeof window !== 'undefined' && (window.SpeechRecognition || window.webkitSpeechRecognition)))}</span></li>
          <li><b>{t('Claude voice', 'Claude आवाज़')}</b><span>{on(caps.tts)}</span></li>
          <li><b>{t('Shared Dept queue', 'साझा विभाग सूची')}</b><span>{on(caps.db)}</span></li>
        </ul>
        <p className="small mut">{t('When a service is not offered, Sakha uses its offline engine, the browser voice and this device. In the pilot: LLM in an India region, BHASHINI speech.', 'सेवा न हो तो सखा ऑफ़लाइन इंजन, ब्राउज़र आवाज़ और इसी डिवाइस का उपयोग करता है। पायलट में: भारत क्षेत्र में LLM, BHASHINI आवाज़।')}</p>
      </section>
      <section className="card">
        <h2>{t('Privacy', 'निजता')}</h2>
        <p className="mut">{t('No login and no personal data. Questions are logged anonymously so the Department can see what visitors need (DPDP Act 2023). Photos you contribute are resized and checked before anyone sees them.', 'कोई लॉगिन नहीं, कोई निजी डेटा नहीं। प्रश्न गुमनाम रूप से दर्ज होते हैं ताकि विभाग यात्रियों की ज़रूरत समझ सके (DPDP अधिनियम 2023)। आपकी फ़ोटो छोटी करके जाँच के बाद ही दिखाई जाती है।')}</p>
        <button className="btn ghost danger" onClick={resetDemo}>{t('Reset this device (clear demo data)', 'इस डिवाइस को रीसेट करें')}</button>
      </section>
    </div>
  )
}
