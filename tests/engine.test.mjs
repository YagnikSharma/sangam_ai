// Offline engine + planner checks. Run: npm test
const base = new URL('../src/', import.meta.url).href
const { ask } = await import(base + 'lib/engine.js')
const P = await import(base + 'lib/planner.js')
const real = [
 ['Who built Bara Imambara?','baraimambara'],['बड़ा इमामबाड़ा किसने बनवाया?','baraimambara'],['Tell me about Banke Bihari Temple','bankebihari'],
 ['विश्राम घाट का नाम कैसे पड़ा?','vishram'],['Who built Govind Dev Temple?','govinddev'],['Is the Taj Mahal open on Friday?','tajmahal'],
 ['बेबी ताज किसने बनवाया?','itimad'],['When is the Ganga aarti at Dashashwamedh Ghat?','dashashwamedh'],['काशी विश्वनाथ मंदिर किसने बनवाया?','kashivishwanath'],
 ['What happened at Sarnath?','sarnath'],['When was the Ram Mandir consecrated?','rammandir'],['What is Triveni Sangam?','sangam'],
 ['Who built Allahabad Fort?','allahabadfort'],['Is Nidhivan open at night?','nidhivan'],['Prem Mandir timings','premmandir']]
const trap = ['Who built the Eiffel Tower?','Is photography allowed inside Banke Bihari?','When did Shah Jahan visit Prem Mandir?','What is the WiFi password at the Residency?','Taj Mahal mein kitne cricket stadium hain?']
let pass=0
for (const [q,id] of real){const a=await ask(q,{city:'mathura-vrindavan',lang:/[\u0900-\u097F]/.test(q)?'hi':'en',persona:'quick',verified:[]});const ok=!a.none&&a.poi.id===id;pass+=ok;console.log(ok?'PASS':'FAIL','real',q,'->',a.none?'NOT SURE':a.poi.id, a.none?'':a.segs[0].text.slice(0,70))}
for (const q of trap){const a=await ask(q,{city:'agra',lang:'en',persona:'quick',verified:[]});pass+=!!a.none;console.log(a.none?'PASS':'FAIL','trap',q,'->',a.none?'NOT SURE':a.poi.id)}
// verified answer loop
const v=[{id:'v1',q:'Is photography allowed inside Banke Bihari?',poiId:'bankebihari',answer:'Photography is not allowed inside the sanctum (sample officer answer).'}]
const a=await ask('Is photography allowed inside Banke Bihari?',{city:'mathura-vrindavan',lang:'en',persona:'quick',verified:v});console.log(!a.none&&a.segs[0].l==='dept'?'PASS':'FAIL','dept-verified answer used ->',a.none?'NOT SURE':a.segs[0].text)
console.log(`\nQ&A: ${pass}/${real.length+trap.length}`)
// planner
const req=P.parseRequest('Plan 2 days in Vrindavan for my parents, ₹15,000','lucknow');console.log('parsed',JSON.stringify(req))
const r1=P.planTrip(req);console.log('plan total',r1.total,'target',r1.target,'days',r1.itinerary.length,r1.itinerary.map(d=>d.stops.map(s=>s.label+' '+s.po.id).join(' > ')).join(' | '))
const c=P.parseNegotiation("Bring it to ₹10,000, don't compromise darshan time, stay can be simpler",r1);console.log('neg',JSON.stringify(c))
const r2=P.planTrip(req,{target:c.target,locks:c.locks,flex:c.flex,start:r1.sel});console.log('after',r2.total,'<= 10000?',r2.total<=10000,'guide kept:',r2.sel.guide.n)
for (const t of ['1 day in Agra for a family of 4, ₹10,000','2 दिन अयोध्या, 2 लोग, ₹9,000','3 days in Varanasi for 2, 18k, with my elderly mother']){const q=P.parseRequest(t,'lucknow');const r=P.planTrip(q);console.log(t,'->',q.city,q.days,'d',q.travellers,'p',q.budget,'elders',q.elders,'| total',r.total)}
// every scheduled stop must be open at its hour (all cities, normal + elders)
const C = await import(base + 'lib/crowd.js'); const { PACKS } = await import(base + 'data/packs.js')
let bad = 0, n = 0
for (const city of Object.keys(PACKS)) for (const elders of [false, true]) {
  const r = P.planTrip({ city, days: 3, travellers: 2, budget: 15000, elders, kids: false, wheelchair: false })
  for (const d of r.itinerary) for (const s of d.stops) { n++; if (!C.isOpen(s.po, s.hour)) { bad++; console.log('CLOSED AT VISIT', city, s.po.id, s.label) } }
}
console.log(`open-hours check: ${n - bad}/${n} stops open`)
