/* The board: one SVG, drawn the way the player sits. The player's own home board is always at the bottom right and the
 * checkers always travel the same way round, whichever side they play, so the picture never has to be learned twice.
 * Pieces keep their identity, so a move is a checker sliding (a CSS transition on its transform). Tapping a point
 * with a movable checker selects it and lights where it can go; tapping a lit point plays the step. */
import { useMemo } from 'react'
import { distance, type Move, type Seat } from '../../lib/nard/rules'
import type { Piece, Spot } from '../../lib/nard/pieces'
import { fa } from '../../lib/format'

const W = 1090, H = 700
const X0 = 52, PW = 70, BAR_X = 472, BAR_W = 56, TOP = 44, BOT = 656, LEN = 262, R = 30
const colX = (c: number) => (c < 6 ? X0 + c * PW : X0 + 6 * PW + BAR_W + (c - 6) * PW) + PW / 2
/** column of point p, the same for both viewers: the far (top) row runs right to left, the near row left to right */
const colOf = (p: number) => (p <= 12 ? 12 - p : p - 13)
/** is point p in the top row for this viewer */
const onTop = (p: number, viewer: Seat) => (viewer === 0 ? p >= 13 : p <= 12)

function stackY(top: boolean, i: number, n: number): number {
  const step = n <= 5 ? 2 * R + 2 : Math.min(2 * R + 2, (LEN - 2 * R - 6) / (n - 1))
  return top ? TOP + R + 3 + i * step : BOT - R - 3 - i * step
}

export interface BoardProps {
  viewer: Seat
  pieces: Piece[]
  /** steps the player may take now (empty when it is not their turn) */
  legal: Move[]
  selected: Spot | null
  moving: ReadonlySet<string>
  onSpot: (spot: Spot) => void
  onOff: () => void
}

function Checker({ seat, x, y, lifted, hop, count }: { seat: Seat; x: number; y: number; lifted: boolean; hop: boolean; count?: number }) {
  return (
    <g className={`nd-chk nd-s${seat}`} style={{ transform: `translate(${x}px, ${y - (lifted ? 9 : 0)}px)` }}>
      <g className={hop ? 'nd-hop' : undefined}>
        <circle r={R} className={`nd-ck nd-ck-${seat}`} />
        <circle r={R - 5} className="nd-ck-ring" />
        <path className="nd-ck-star" d="M0-14L4-5 13-9 8-1 14 6 5 5 3 14 -2 6 -11 11 -7 2 -15-3 -6-4Z" transform="scale(.8)" />
        {lifted && <circle r={R + 3} className="nd-ck-glow" />}
        {count && count > 6 ? <text className="nd-ck-n" y="7" textAnchor="middle">{fa(count)}</text> : null}
      </g>
    </g>
  )
}

export function Board({ viewer, pieces, legal, selected, moving, onSpot, onOff }: BoardProps) {
  const groups = useMemo(() => {
    const g = new Map<string, Piece[]>()
    for (const p of pieces) { const k = `${p.seat}:${p.at}`; const l = g.get(k); if (l) l.push(p); else g.set(k, [p]) }
    return g
  }, [pieces])

  const origins = useMemo(() => new Set(legal.map((m) => m.from)), [legal])
  const dests = useMemo(() => new Set(selected == null ? [] : legal.filter((m) => m.from === selected).map((m) => m.to)), [legal, selected])

  const place = new Map<string, { x: number; y: number; n: number; top: boolean; last: boolean; spot: Spot }>()
  for (const [key, list] of groups) {
    const [seatS, atS] = key.split(':')
    const seat = Number(seatS) as Seat
    const at: Spot = atS === 'bar' || atS === 'off' ? atS : Number(atS)
    list.forEach((p, i) => {
      const far = seat !== viewer
      let x: number, y: number, top: boolean
      if (at === 'bar') {
        top = far
        x = BAR_X + BAR_W / 2
        y = top ? H / 2 - R - 8 - i * 60 : H / 2 + R + 8 + i * 60
      } else if (at === 'off') {
        top = far
        x = 1050
        y = top ? TOP + 16 + i * 22 : BOT - 16 - i * 22
      } else {
        top = onTop(at, viewer)
        x = colX(colOf(at)); y = stackY(top, i, list.length)
      }
      place.set(p.id, { x, y, n: list.length, top, last: i === list.length - 1, spot: at })
    })
  }

  const tri = (p: number) => {
    const top = onTop(p, viewer), cx = colX(colOf(p))
    return top ? `${cx - PW / 2 + 3},${TOP} ${cx + PW / 2 - 3},${TOP} ${cx},${TOP + LEN}` : `${cx - PW / 2 + 3},${BOT} ${cx + PW / 2 - 3},${BOT} ${cx},${BOT - LEN}`
  }
  const points = Array.from({ length: 24 }, (_, i) => i + 1)
  const label = (p: number) => fa(distance(viewer, p))

  return (
    <svg className="nd-board" viewBox={`0 0 ${W} ${H}`} role="group" aria-label="تختهٔ نرد">
      <defs>
        <pattern id="nd-khatam" width="26" height="26" patternUnits="userSpaceOnUse">
          <rect width="26" height="26" fill="#3b2113" />
          <path d="M13 1.5l3 6.2 6.8.8-5 4.7 1.4 6.7L13 16.6 6.8 19.9l1.4-6.7-5-4.7 6.8-.8z" fill="#e8d3a0" opacity=".9" />
          <path d="M13 6l1.6 3.4 3.7.5-2.7 2.5.8 3.7L13 14.2l-3.4 1.9.8-3.7-2.7-2.5 3.7-.5z" fill="#17877f" />
          <circle cx="0" cy="0" r="2" fill="#c8963e" /><circle cx="26" cy="0" r="2" fill="#c8963e" /><circle cx="0" cy="26" r="2" fill="#c8963e" /><circle cx="26" cy="26" r="2" fill="#c8963e" />
        </pattern>
        <linearGradient id="nd-wood" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#4a2a16" /><stop offset=".5" stopColor="#3a2012" /><stop offset="1" stopColor="#2b170c" /></linearGradient>
        <linearGradient id="nd-field" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#2a1a2e" /><stop offset="1" stopColor="#1c1224" /></linearGradient>
        <radialGradient id="nd-ivory" cx=".35" cy=".3" r=".9"><stop offset="0" stopColor="#fffaf0" /><stop offset=".7" stopColor="#eadfc2" /><stop offset="1" stopColor="#c9b88c" /></radialGradient>
        <radialGradient id="nd-garnet" cx=".35" cy=".3" r=".9"><stop offset="0" stopColor="#b24558" /><stop offset=".6" stopColor="#7a1f31" /><stop offset="1" stopColor="#47101c" /></radialGradient>
      </defs>
      <rect x="0" y="0" width="1000" height={H} rx="26" fill="url(#nd-wood)" />
      <rect x="0" y="0" width="1000" height={H} rx="26" fill="url(#nd-khatam)" opacity=".55" />
      <rect x={X0 - 6} y={TOP - 6} width={896 + 12} height={612 + 12} rx="10" fill="none" stroke="#c8963e" strokeWidth="3" />
      <rect x={X0} y={TOP} width="896" height="612" fill="url(#nd-field)" />
      <rect x={BAR_X} y={TOP} width={BAR_W} height="612" fill="url(#nd-khatam)" />
      <rect x={BAR_X} y={TOP} width={BAR_W} height="612" fill="none" stroke="#c8963e" strokeWidth="2" />
      <rect x="1004" y={TOP} width="86" height="612" rx="12" fill="#2b170c" stroke="#c8963e" strokeWidth="2" className={dests.has('off') ? 'nd-off-lit' : undefined} />
      {points.map((p) => (
        <polygon key={p} points={tri(p)} className={`nd-tri ${p % 2 ? 'nd-tri-a' : 'nd-tri-b'}`} />
      ))}
      {points.map((p) => {
        const top = onTop(p, viewer)
        return <text key={`l${p}`} className="nd-num" x={colX(colOf(p))} y={top ? TOP - 12 : BOT + 28} textAnchor="middle">{label(p)}</text>
      })}

      {/* lit destinations */}
      {points.map((p) => dests.has(p) && (
        <g key={`d${p}`} className="nd-dest">
          <polygon points={tri(p)} className="nd-dest-tri" />
          <circle cx={colX(colOf(p))} cy={onTop(p, viewer) ? TOP + 40 : BOT - 40} r="13" className="nd-dest-dot" />
        </g>
      ))}

      {/* pieces, drawn in a fixed order so a move is a slide and not a re-insertion */}
      {[...pieces].sort((a, b) => (a.id < b.id ? -1 : 1)).map((p) => {
        const at = place.get(p.id)!
        const mine = p.seat === viewer
        const liftable = at.last && selected === p.at && mine
        return <Checker key={p.id} seat={p.seat} x={at.x} y={at.y} lifted={liftable} hop={moving.has(p.id)} count={at.last ? at.n : undefined} />
      })}

      {/* touch targets, over everything */}
      {points.map((p) => {
        const top = onTop(p, viewer), cx = colX(colOf(p))
        const can = origins.has(p) || dests.has(p)
        return <rect key={`t${p}`} x={cx - PW / 2} y={top ? TOP : BOT - LEN} width={PW} height={LEN} className={`nd-hit${can ? ' is-live' : ''}${origins.has(p) ? ' is-origin' : ''}`} onClick={() => onSpot(p)} />
      })}
      {origins.has('bar') && <rect x={BAR_X} y={H / 2} width={BAR_W} height={H / 2 - 44} className="nd-hit is-live is-origin" onClick={() => onSpot('bar')} />}
      <rect x="1004" y={TOP} width="86" height="612" className={`nd-hit${dests.has('off') ? ' is-live' : ''}`} onClick={() => dests.has('off') && onOff()} />
    </svg>
  )
}
