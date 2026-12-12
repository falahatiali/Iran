import { Link } from '@tanstack/react-router'
import { useState } from 'react'
import { BASEMAP, LAND_PATH } from '../../data/basemap'
import { ROADS, type Road } from '../../data/roads'
import './roads.css'

const project = ([lon, lat]: [number, number]): [number, number] => {
  const k = (BASEMAP.scale * Math.PI) / 180
  return [BASEMAP.width / 2 + (lon - BASEMAP.center[0]) * k, BASEMAP.height / 2 - (lat - BASEMAP.center[1]) * k]
}

function RoadLine({ road, on }: { road: Road; on: boolean }) {
  const pts = road.stops.map((s) => project([s.lon, s.lat]))
  const d = 'M' + pts.map((p) => p.map((n) => n.toFixed(1)).join(' ')).join('L')
  return (
    <g opacity={on ? 1 : 0.18}>
      <path d={d} fill="none" stroke={road.color} strokeWidth={on ? 3 : 2} strokeDasharray={road.kind === 'ends' ? '7 6' : undefined} strokeLinecap="round" strokeLinejoin="round" />
      {pts.map((p, i) => (
        <g key={road.stops[i].name}>
          <circle cx={p[0]} cy={p[1]} r={on ? 4.5 : 3} fill={road.color} stroke="#0a1636" strokeWidth="1.5" />
          {on && <text x={p[0] + 7} y={p[1] - 7} fill="#f6efe1" fontSize="13">{road.stops[i].name}</text>}
        </g>
      ))}
    </g>
  )
}

export function RoadsPage() {
  const [slug, setSlug] = useState(ROADS[0].slug)
  const road = ROADS.find((r) => r.slug === slug) ?? ROADS[0]
  return (
    <div className="rd mx-auto max-w-5xl px-4 py-12">
      <header>
        <p className="rd-kicker">راه‌ها</p>
        <h1 className="rd-h1">راه‌هایی که ایران را به جهان می‌بستند</h1>
        <p className="rd-lede">سه راه بزرگ که از ایران گذشتند. یکی را بردار تا روی نقشه ببینی و بخوانی چه می‌دانیم و از چه کسی.</p>
      </header>
      <div className="rd-tabs" role="tablist" aria-label="راه‌ها">
        {ROADS.map((r) => (
          <button key={r.slug} role="tab" type="button" aria-selected={r.slug === slug} className={r.slug === slug ? 'is-on' : ''} onClick={() => setSlug(r.slug)}>
            <span className="rd-dot" style={{ background: r.color }} aria-hidden="true" />{r.name}
          </button>
        ))}
      </div>
      <figure className="rd-map">
        <svg viewBox={`0 0 ${BASEMAP.width} ${BASEMAP.height}`} role="img" aria-label={`نقشهٔ ساده‌شدهٔ ${road.name}`}>
          <rect width="100%" height="100%" fill="#0a1636" />
          <path d={LAND_PATH} fill="#1b2a52" stroke="#d9b45a" strokeOpacity=".25" strokeWidth=".6" />
          {ROADS.filter((r) => r.slug !== slug).map((r) => <RoadLine key={r.slug} road={r} on={false} />)}
          <RoadLine road={road} on />
        </svg>
        <figcaption>{road.kind === 'ends' ? 'خط‌چین فقط دو سر راه را به هم وصل می‌کند و مسیر جاده نیست.' : 'ایستگاه‌ها را با خط ساده به هم وصل کرده‌ایم؛ این مسیر دقیق جاده نیست.'} خطوط ساحلی: Natural Earth (مالکیت عمومی).</figcaption>
      </figure>
      <section className="rd-body" aria-live="polite">
        <h2>{road.name}</h2>
        <p className="rd-period">{road.period}</p>
        {road.text.map((t) => <p key={t}>{t}</p>)}
        <ul className="rd-see">{road.see.map((s) => <li key={s.href}>{s.href.startsWith('/') && <Link to={s.href}>{s.label}</Link>}</li>)}</ul>
        <p className="rd-refs">منبع: {road.refs.join('؛ ')}</p>
      </section>
    </div>
  )
}
