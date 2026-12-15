export function km(a, b) {
  const R = 6371, d = x => (x * Math.PI) / 180
  const dLat = d(b.lat - a.lat), dLng = d(b.lng - a.lng)
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(d(a.lat)) * Math.cos(d(b.lat)) * Math.sin(dLng / 2) ** 2
  return 2 * R * Math.asin(Math.sqrt(h))
}
export const fmtDist = k => (k < 1 ? `${Math.round(k * 1000 / 10) * 10} m` : `${k.toFixed(1)} km`)
export const walkMin = k => Math.max(1, Math.round((k * 1000) / 75))

// Read GPS coordinates from a JPEG's EXIF block (no library). Returns {lat,lng} or null.
export function exifGps(buf) {
  try {
    const v = new DataView(buf)
    if (v.getUint16(0) !== 0xffd8) return null
    let o = 2
    while (o < v.byteLength - 4) {
      const marker = v.getUint16(o)
      const len = v.getUint16(o + 2)
      if (marker === 0xffe1 && v.getUint32(o + 4) === 0x45786966) return parseTiff(v, o + 10)
      if ((marker & 0xff00) !== 0xff00) return null
      o += 2 + len
    }
  } catch { /* not a readable JPEG */ }
  return null
}
function parseTiff(v, t) {
  const le = v.getUint16(t) === 0x4949
  const u16 = p => v.getUint16(p, le), u32 = p => v.getUint32(p, le)
  const ifd0 = t + u32(t + 4)
  let gpsOff = null
  for (let i = 0, n = u16(ifd0); i < n; i++) { const e = ifd0 + 2 + i * 12; if (u16(e) === 0x8825) gpsOff = t + u32(e + 8) }
  if (gpsOff == null) return null
  const tags = {}
  for (let i = 0, n = u16(gpsOff); i < n; i++) {
    const e = gpsOff + 2 + i * 12, tag = u16(e), type = u16(e + 2)
    if (type === 2) tags[tag] = String.fromCharCode(v.getUint8(e + 8))
    if (type === 5) { const p = t + u32(e + 8); tags[tag] = [0, 1, 2].map(k => u32(p + k * 8) / u32(p + k * 8 + 4)) }
  }
  if (!tags[2] || !tags[4]) return null
  const dec = a => a[0] + a[1] / 60 + a[2] / 3600
  let lat = dec(tags[2]), lng = dec(tags[4])
  if (tags[1] === 'S') lat = -lat
  if (tags[3] === 'W') lng = -lng
  return { lat, lng }
}
