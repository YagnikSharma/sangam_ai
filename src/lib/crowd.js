// Synthetic crowd model (SAMPLE). In the pilot this is replaced by ticketing / gate counters / ICCC feeds.
import { FESTIVALS, seeded } from '../data/demo.js'

export function festivalFactor(city, date = new Date()) {
  const f = FESTIVALS.find(x => x.city === city && x.month === date.getMonth() + 1)
  return f ? f.crowd : 1
}

// Opening windows parsed from the indicative timings text, e.g. '7:45–12:00, 17:30–21:30'.
export function openWindows(po) {
  const w = [...po.timings.matchAll(/(\d{1,2}):(\d{2})\s*[–-]\s*(\d{1,2}):(\d{2})/g)].map(m => [+m[1] + m[2] / 60, +m[3] + m[4] / 60])
  if (w.length) return w
  if (/24 hours/i.test(po.timings)) return [[0, 24]]
  if (/sunrise/i.test(po.timings)) return [[6, 18]]
  if (/daytime/i.test(po.timings)) return [[8, 17]]
  return [[5, 22]]
}
const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
export function isOpen(po, hour, date = new Date()) {
  const cd = po.timings.match(/closed (Sun|Mon|Tue|Wed|Thu|Fri|Sat)/)
  if (cd && DAYS[date.getDay()] === cd[1]) return false
  const mid = hour + 0.5
  return openWindows(po).some(([a, b]) => a <= mid && mid <= b)
}

// 0 = closed at that hour
export function crowdAt(po, hour, date = new Date(), city = po.city) {
  if (!isOpen(po, hour, date)) return 0
  let v = 6
  for (const p of po.peak) v += 62 * Math.exp(-((hour - p) ** 2) / 4.5)
  const dow = date.getDay()
  if (dow === 0 || dow === 6) v *= 1.25
  v *= Math.min(1.45, 0.75 + 0.3 * festivalFactor(city, date))
  const r = seeded(po.id + date.toDateString() + hour)
  v += (r() - 0.5) * 6
  return Math.max(1, Math.min(100, Math.round(v)))
}

export function level(v) { return v === 0 ? 'closed' : v > 60 ? 'high' : v > 30 ? 'mid' : 'low' }
export const LEVEL_TXT = { closed: ['Closed', 'बंद'], low: ['Low', 'कम'], mid: ['Moderate', 'मध्यम'], high: ['High', 'अधिक'] }

export function bestHour(po, date = new Date(), from = 6, to = 20) {
  let b = from, bv = 1e9
  for (let h = from; h <= to; h++) { const v = crowdAt(po, h, date); if (v > 0 && v < bv) { bv = v; b = h } }
  return b
}

export function hourLabel(h) { const s = h >= 12 ? 'pm' : 'am'; const x = h % 12 || 12; return `${x} ${s}` }

// monthly footfall index for a city (SAMPLE, illustrative)
export function monthlyFootfall(city) {
  const r = seeded(city + 'months')
  return Array.from({ length: 12 }, (_, m) => {
    const winter = [0, 1, 9, 10, 11].includes(m) ? 1.25 : [4, 5, 6].includes(m) ? 0.7 : 1
    const fest = FESTIVALS.filter(f => f.city === city && f.month === m + 1).reduce((a, f) => a * f.crowd, 1)
    return Math.round(40 * winter * Math.min(fest, 2) + r() * 8)
  })
}
