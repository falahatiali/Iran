/* The map beside the Safarnameh: the lands of the journey, the route walked so far, the places named in the section
 * being read, and a small caravan that walks the new leg. Our own light drawing on the public-domain base map
 * (lazy chunk); the camel is the home page's, drawn by the same component and moved by CSS only. Under reduced
 * motion the route simply appears, nothing walks. */
import { useEffect, useMemo, useState } from 'react'
import { Camel } from '../home/Camel'
import { PLACES, type Place } from '../../data/safarnameh/places'
import { hereAt, newLegs, project, routeThrough, visitsIn, visitsThrough } from '../../lib/safarnameh/model'
import './map.css'

const FRAME = { from: [43, 26], to: [20, 69] } as const
const [x0, y0] = project(FRAME.from[0], 26)
const [x1, y1] = project(FRAME.to[0], 69.5)
const VB = `${x0} ${y0} ${x1 - x0} ${y1 - y0}`
const at = (p: Place) => project(p.lat, p.lon)

export function RouteMap({ section, onPick, picked }: { section: number; onPick: (p: Place) => void; picked: string | null }) {
  const [land, setLand] = useState('')
  useEffect(() => { void import('../../data/basemap').then((m) => setLand(m.LAND_PATH)) }, [])
  const legs = useMemo(() => routeThrough(section), [section])
  const fresh = useMemo(() => new Set(newLegs(section).map((l) => `${l.from.id}>${l.to.id}`)), [section])
  const here = hereAt(section)
  const reached = useMemo(() => new Map(visitsThrough(section).map((v) => [v.place.id, v.place])), [section])
  const now = useMemo(() => new Set(visitsIn(section).map((v) => v.place.id)), [section])
  const last = legs.at(-1)
  const [cx, cy] = here ? at(here.place) : [0, 0]
  const dir = last && last.to.lon < last.from.lon ? 1 : -1 // the camel faces left; flip it when the leg runs east
  const unreached = PLACES.filter((p) => !reached.has(p.id))
  return (
    <svg className="sb-map" viewBox={VB} role="group" aria-label={here ? `نقشهٔ راه ناصرخسرو تا ${here.place.name}` : 'نقشهٔ راه ناصرخسرو'} preserveAspectRatio="xMidYMid meet">
      <rect x={x0} y={y0} width={x1 - x0} height={y1 - y0} className="sb-sea" />
      {land ? <path d={land} className="sb-land" aria-hidden="true" /> : null}
      <g aria-hidden="true">
        {unreached.filter((p) => p.certainty === 'sure').map((p) => { const [x, y] = at(p); return <circle key={p.id} cx={x} cy={y} r="1.6" className="sb-ghost" /> })}
        {legs.map((l) => {
          const [ax, ay] = at(l.from), [bx, by] = at(l.to)
          const isNew = fresh.has(`${l.from.id}>${l.to.id}`) && l.section === section
          return <path key={`${l.from.id}>${l.to.id}>${l.section}`} d={`M${ax} ${ay}L${bx} ${by}`} pathLength={1} className={isNew ? 'sb-leg sb-leg-new' : 'sb-leg'} />
        })}
      </g>
      {[...reached.values()].map((p) => {
        const [x, y] = at(p)
        const doubt = p.certainty === 'uncertain'
        return (
          <g key={p.id} className="sb-pin" data-now={now.has(p.id) ? '1' : '0'} data-doubt={doubt ? '1' : '0'} data-picked={picked === p.id ? '1' : '0'}
            role="button" tabIndex={0} aria-label={`${p.name}${doubt ? '، جایش نامطمئن است' : ''}`}
            onClick={() => onPick(p)} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onPick(p) } }}>
            <circle cx={x} cy={y} r="9" className="sb-hit" />
            {now.has(p.id) ? <circle cx={x} cy={y} r="5" className="sb-ring" /> : null}
            <circle cx={x} cy={y} r={doubt ? 3.2 : 2.6} className="sb-dot" />
            {now.has(p.id) || picked === p.id ? <text x={x} y={y - 7} className="sb-label" textAnchor="middle">{p.name}</text> : null}
          </g>
        )
      })}
      {here ? (
        <g className="sb-walker" aria-hidden="true" style={{ transform: `translate(${cx}px, ${cy}px)` }}>
          <g transform={`scale(${0.5 * dir} 0.5) translate(-25 -45)`}><g className="sb-camel"><Camel /></g></g>
        </g>
      ) : null}
    </svg>
  )
}
