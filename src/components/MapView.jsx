import { useEffect, useRef, useState } from 'react'
import { useApp } from '../store.jsx'

const STYLE = 'https://tiles.openfreemap.org/styles/liberty'
let probe = null
// Can this page reach map tiles? (blocked inside sandboxed hosts -> drawn map)
function canUseTiles() {
  if (!probe) {
    probe = (async () => {
      try {
        const ac = new AbortController(); const tm = setTimeout(() => ac.abort(), 3500)
        const r = await fetch(STYLE, { signal: ac.signal }); clearTimeout(tm)
        return r.ok
      } catch { return false }
    })()
  }
  return probe
}

const HEAT = v => (v > 60 ? '#d7301f' : v > 30 ? '#e8a013' : '#2f9e62')

// points: [{id, lat, lng, name, v (0-100, optional), kind}] · extra: small markers [{id,lat,lng,label,color}]
export default function MapView({ points, extra = [], selected, onSelect, three = false, height = 300, label, onMode }) {
  const [mode, setMode] = useState('probe')
  const box = useRef(null), map = useRef(null), mk = useRef([])
  const { hi } = useApp()

  useEffect(() => { let on = true; canUseTiles().then(ok => on && setMode(ok ? 'gl' : 'svg')); return () => { on = false } }, [])
  useEffect(() => { onMode && mode !== 'probe' && onMode(mode) }, [mode, onMode])
  const spin = useRef(null)
  function orbitNow() {
    const m = map.current; if (!m) return
    clearInterval(spin.current); let b = m.getBearing(), n = 0
    spin.current = setInterval(() => { b += 1.2; try { m.rotateTo(b, { duration: 0 }) } catch { /* ignore */ } if (++n > 300) clearInterval(spin.current) }, 30)
  }
  useEffect(() => () => clearInterval(spin.current), [])

  // real map
  useEffect(() => {
    if (mode !== 'gl' || !box.current) return
    let dead = false
    ;(async () => {
      try {
        const [{ default: maplibregl }] = await Promise.all([import('maplibre-gl'), import('maplibre-gl/dist/maplibre-gl.css')])
        if (dead) return
        const c = centerOf(points)
        const m = new maplibregl.Map({ container: box.current, style: STYLE, center: [c.lng, c.lat], zoom: three ? 16 : 11.5, pitch: three ? 62 : 0, bearing: three ? -20 : 0, attributionControl: { compact: true } })
        map.current = m
        m.on('load', () => {
          if (dead) return
          // 3D opens on the selected place; the 2D map opens on the whole city
          const sp = selected && points.find(x => x.id === selected)
          if (three && sp) m.jumpTo({ center: [sp.lng, sp.lat], zoom: 16.6, pitch: 62, bearing: -20 })
          else if (!three) fit(m, points)
          m.addSource('pts', { type: 'geojson', data: geo(points) })
          if (points.some(p => p.v != null)) m.addLayer({ id: 'heat', type: 'heatmap', source: 'pts', paint: { 'heatmap-weight': ['/', ['get', 'v'], 100], 'heatmap-radius': ['interpolate', ['linear'], ['zoom'], 10, 35, 15, 90], 'heatmap-intensity': 1.3, 'heatmap-opacity': 0.75, 'heatmap-color': ['interpolate', ['linear'], ['heatmap-density'], 0, 'rgba(0,0,0,0)', 0.2, '#2f9e62', 0.5, '#e8a013', 0.8, '#ef6c1a', 1, '#d7301f'] } })
          if (three) { const l = m.getStyle().layers.find(x => x.type === 'fill-extrusion'); if (l) { m.setPaintProperty(l.id, 'fill-extrusion-color', '#e9c79a'); m.setPaintProperty(l.id, 'fill-extrusion-opacity', 0.95) } }
          drawMarkers(maplibregl)
        })
      } catch { if (!dead) setMode('svg') }
    })()
    function drawMarkers(maplibregl) {
      mk.current.forEach(x => x.remove()); mk.current = []
      for (const p of points) {
        const d = document.createElement('button')
        d.dataset.id = p.id; d.dataset.name = p.name; d.title = p.name; d.setAttribute('aria-label', p.name)
        pinState(d, p.id === selected)
        d.onclick = () => onSelect && onSelect(p.id)
        mk.current.push(new maplibregl.Marker({ element: d, anchor: 'bottom' }).setLngLat([p.lng, p.lat]).addTo(map.current))
      }
      for (const e of extra) {
        const d = document.createElement('span'); d.className = 'gldot'; d.style.background = e.color || '#0E7C86'; d.title = e.label
        mk.current.push(new maplibregl.Marker({ element: d }).setLngLat([e.lng, e.lat]).addTo(map.current))
      }
    }
    return () => { dead = true; mk.current.forEach(x => x.remove()); try { map.current && map.current.remove() } catch { /* already gone */ } map.current = null }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, three, points.map(p => p.id).join()])

  useEffect(() => {
    const m = map.current
    if (!m || !selected) return
    const p = points.find(x => x.id === selected)
    if (p) try { m.flyTo({ center: [p.lng, p.lat], zoom: three ? 16.6 : 14.5, pitch: three ? 62 : 0, duration: 1600 }) } catch { /* map not ready */ }
    try { const src = m.getSource('pts'); src && src.setData(geo(points)) } catch { /* ignore */ }
    for (const x of mk.current) { const el = x.getElement(); if (el.dataset.id) pinState(el, el.dataset.id === selected) }
  }, [selected, points, three])

  if (mode === 'gl') return <div className="mapwrap"><div className="map" style={{ height }} ref={box} aria-label={label} />{three && <button className="btn orbit" onClick={orbitNow}>⟳ {hi ? 'घुमाएँ' : 'Orbit'}</button>}</div>
  return <SvgMap points={points} extra={extra} selected={selected} onSelect={onSelect} height={height} hi={hi} label={label} loading={mode === 'probe'} />
}


// only the selected place shows its name; the others are small dots (names in tooltip / aria-label)
function pinState(el, on) { el.className = 'glpin' + (on ? ' on' : ' dot'); el.textContent = on ? el.dataset.name : '' }
function centerOf(pts) { const n = pts.length || 1; return { lat: pts.reduce((a, p) => a + p.lat, 0) / n, lng: pts.reduce((a, p) => a + p.lng, 0) / n } }
function geo(pts) { return { type: 'FeatureCollection', features: pts.map(p => ({ type: 'Feature', properties: { v: p.v ?? 30 }, geometry: { type: 'Point', coordinates: [p.lng, p.lat] } })) } }
function fit(m, pts) { const xs = pts.map(p => p.lng), ys = pts.map(p => p.lat); try { m.fitBounds([[Math.min(...xs), Math.min(...ys)], [Math.max(...xs), Math.max(...ys)]], { padding: 50, duration: 0, maxZoom: 15 }) } catch { /* ignore */ } }

function SvgMap({ points, extra, selected, onSelect, height, label, loading }) {
  const W = 400, H = 300, pad = 34
  const all = [...points, ...extra]
  const xs = all.map(p => p.lng), ys = all.map(p => p.lat)
  let x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys)
  // keep true proportions (cos(lat) for longitude) and centre the data
  const k = Math.cos(((y0 + y1) / 2) * Math.PI / 180)
  const spanX = Math.max((x1 - x0) * k, 0.004), spanY = Math.max(y1 - y0, 0.004)
  const sc = Math.min((W - pad * 2) / spanX, (H - pad * 2) / spanY)
  const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2
  const px = l => W / 2 + (l - cx) * k * sc, py = l => H / 2 - (l - cy) * sc
  return (
    <div className="map svgmap" style={{ height }} role="img" aria-label={label}>
      <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMid meet">
        <defs>
          <pattern id="grid" width="20" height="20" patternUnits="userSpaceOnUse"><path d="M20 0H0V20" fill="none" className="gridline" /></pattern>
          {['#2f9e62', '#e8a013', '#d7301f'].map(c => <radialGradient key={c} id={'g' + c.slice(1)}><stop offset="0" stopColor={c} stopOpacity=".55" /><stop offset="1" stopColor={c} stopOpacity="0" /></radialGradient>)}
        </defs>
        <rect width={W} height={H} className="mapbg" />
        <rect width={W} height={H} fill="url(#grid)" />
        {points.filter(p => p.v != null).map(p => <circle key={'h' + p.id} cx={px(p.lng)} cy={py(p.lat)} r={14 + p.v * 0.42} fill={`url(#g${HEAT(p.v).slice(1)})`} />)}
        {extra.map(e => <g key={e.id}><circle cx={px(e.lng)} cy={py(e.lat)} r="4.5" fill={e.color || '#0E7C86'} stroke="#fff" strokeWidth="1.5" /><title>{e.label}</title></g>)}
        {points.map(p => {
          const on = p.id === selected
          return (
            <g key={p.id} className="pin" onClick={() => onSelect && onSelect(p.id)} tabIndex={0} role="button" aria-label={p.name} onKeyDown={e => (e.key === 'Enter' || e.key === ' ') && onSelect && onSelect(p.id)}>
              <circle cx={px(p.lng)} cy={py(p.lat)} r={on ? 8 : 5.5} className={on ? 'pinon' : 'pinoff'} />
              {(on || points.length <= 8) && <text x={px(p.lng) + 9} y={py(p.lat) + 4} className={on ? 'pintxt on' : 'pintxt'}>{p.name.length > 24 ? p.name.slice(0, 22) + '…' : p.name}</text>}
            </g>
          )
        })}
      </svg>
      <span className="mapnote">{loading ? 'Loading map…' : 'Drawn map · real coordinates'}</span>
    </div>
  )
}
