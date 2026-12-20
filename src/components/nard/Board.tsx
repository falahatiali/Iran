/* The board: one SVG, drawn the way the player sits. The player's own home board is always at the bottom right and the
 * checkers always travel the same way round, whichever side they play, so the picture never has to be learned twice.
 * Pieces keep their identity, so a move is a checker sliding (a CSS transition on its transform). Tapping a point
 * with a movable checker selects it and lights where it can go; tapping a lit point plays the step. */
import { useMemo } from 'react'
import { distance, type Move, type Seat } from '../../lib/nard/rules'
import type { Piece, Spot } from '../../lib/nard/pieces'
import { fa } from '../../lib/format'

/** One way of drawing the board. `wide` is the table as it lies on a desk; `tall` is for a phone held upright: the
 * same twelve columns, but nothing beside them (the borne-off checkers lie in a thin tray above and below), a thin
 * frame and longer points, so a column, and a checker, is about a third wider on the same screen. */
export interface Geo { tall: boolean; W: number; H: number; X0: number; PW: number; BAR_W: number; TOP: number; BOT: number; LEN: number; R: number }
export const WIDE: Geo = { tall: false, W: 1090, H: 700, X0: 52, PW: 70, BAR_W: 56, TOP: 44, BOT: 656, LEN: 262, R: 30 }
export const TALL: Geo = { tall: true, W: 720, H: 800, X0: 14, PW: 54, BAR_W: 44, TOP: 86, BOT: 714, LEN: 272, R: 25 }
const fieldW = (g: Geo) => 12 * g.PW + g.BAR_W
const barX = (g: Geo) => g.X0 + 6 * g.PW
const midY = (g: Geo) => (g.TOP + g.BOT) / 2
const colX = (g: Geo, c: number) => (c < 6 ? g.X0 + c * g.PW : g.X0 + 6 * g.PW + g.BAR_W + (c - 6) * g.PW) + g.PW / 2
/** where the dice lie: the middle of the right half, as a share of the picture's width */
export const diceLeft = (g: Geo): string => `${(((colX(g, 8) + colX(g, 9)) / 2 / g.W) * 100).toFixed(2)}%`
/** column of point p, the same for both viewers: the far (top) row runs right to left, the near row left to right */
const colOf = (p: number) => (p <= 12 ? 12 - p : p - 13)
/** is point p in the top row for this viewer */
const onTop = (p: number, viewer: Seat) => (viewer === 0 ? p >= 13 : p <= 12)

function stackY(g: Geo, top: boolean, i: number, n: number): number {
  const { R, LEN, TOP, BOT } = g
  const step = n <= 5 ? 2 * R + 2 : Math.min(2 * R + 2, (LEN - 2 * R - 6) / (n - 1))
  return top ? TOP + R + 3 + i * step : BOT - R - 3 - i * step
}
const TRAY_H = 44, TRAY_SCALE = 0.6

export interface BoardProps {
  viewer: Seat
  pieces: Piece[]
  /** steps the player may take now (empty when it is not their turn) */
  legal: Move[]
  selected: Spot | null
  moving: ReadonlySet<string>
  onSpot: (spot: Spot) => void
  onOff: () => void
  /** draw the upright board for a narrow screen */
  tall?: boolean
}

interface CheckerProps { seat: Seat; x: number; y: number; r: number; scale: number; lifted: boolean; can: boolean; hop: boolean; count?: number }

function Checker({ seat, x, y, r, scale, lifted, can, hop, count }: CheckerProps) {
  return (
    <g className={`nd-chk nd-s${seat}`} style={{ transform: `translate(${x}px, ${y - (lifted ? 9 : 0)}px) scale(${scale})` }}>
      <g className={hop ? 'nd-hop' : undefined}>
        <circle r={r} cy={lifted ? 9 : 3.5} className="nd-ck-shade" />
        <circle r={r} className={`nd-ck nd-ck-${seat}`} />
        <circle r={r - 5} className="nd-ck-ring" />
        <circle r={r - 9} className="nd-ck-ring2" />
        <path className="nd-ck-star" d="M0-14L4-5 13-9 8-1 14 6 5 5 3 14 -2 6 -11 11 -7 2 -15-3 -6-4Z" transform={`scale(${(r / 30) * 0.8})`} />
        <path className="nd-ck-gloss" d={`M${-r * 0.62} ${-r * 0.3}A${r * 0.7} ${r * 0.7} 0 0 1 ${r * 0.3} ${-r * 0.62}`} />
        {can && !lifted && <circle r={r + 1.5} className="nd-ck-can" />}
        {lifted && <circle r={r + 3} className="nd-ck-glow" />}
        {count && count > 6 ? <text className="nd-ck-n" y={r * 0.24} textAnchor="middle" style={{ fontSize: r * 0.74 }}>{fa(count)}</text> : null}
      </g>
    </g>
  )
}

export function Board({ viewer, pieces, legal, selected, moving, onSpot, onOff, tall = false }: BoardProps) {
  const g = tall ? TALL : WIDE
  const { W, H, X0, PW, BAR_W, TOP, BOT, LEN, R } = g
  const FW = fieldW(g), BAR_X = barX(g), MID = midY(g), FH = BOT - TOP
  const groups = useMemo(() => {
    const m = new Map<string, Piece[]>()
    for (const p of pieces) { const k = `${p.seat}:${p.at}`; const l = m.get(k); if (l) l.push(p); else m.set(k, [p]) }
    return m
  }, [pieces])

  const origins = useMemo(() => new Set(legal.map((m) => m.from)), [legal])
  const dests = useMemo(() => new Set(selected == null ? [] : legal.filter((m) => m.from === selected).map((m) => m.to)), [legal, selected])

  // the two trays for checkers that are off: beside the board when it is wide, above and below it when it is tall
  const tray = (top: boolean) => (g.tall
    ? { x: X0, y: top ? 6 : H - 6 - TRAY_H, w: FW, h: TRAY_H }
    : { x: 1004, y: top ? TOP : MID + 3, w: 86, h: FH / 2 - 3 })

  const place = new Map<string, { x: number; y: number; n: number; top: boolean; last: boolean; spot: Spot; scale: number }>()
  for (const [key, list] of groups) {
    const [seatS, atS] = key.split(':')
    const seat = Number(seatS) as Seat
    const at: Spot = atS === 'bar' || atS === 'off' ? atS : Number(atS)
    list.forEach((p, i) => {
      const far = seat !== viewer
      let x: number, y: number, top: boolean, scale = 1
      if (at === 'bar') {
        top = far
        x = BAR_X + BAR_W / 2
        y = top ? MID - R - 8 - i * 2 * R : MID + R + 8 + i * 2 * R
      } else if (at === 'off') {
        top = far
        if (g.tall) {
          // a row of small checkers, filling from the home side (the right)
          scale = TRAY_SCALE
          x = X0 + FW - 26 - i * ((FW - 52) / 14)
          y = top ? 6 + TRAY_H / 2 : H - 6 - TRAY_H / 2
        } else {
          x = 1047
          y = top ? TOP + 34 + i * 17 : BOT - 34 - i * 17
        }
      } else {
        top = onTop(at, viewer)
        x = colX(g, colOf(at)); y = stackY(g, top, i, list.length)
      }
      place.set(p.id, { x, y, n: list.length, top, last: i === list.length - 1, spot: at, scale })
    })
  }

  const tri = (p: number) => {
    const top = onTop(p, viewer), cx = colX(g, colOf(p))
    return top ? `${cx - PW / 2 + 3},${TOP} ${cx + PW / 2 - 3},${TOP} ${cx},${TOP + LEN}` : `${cx - PW / 2 + 3},${BOT} ${cx + PW / 2 - 3},${BOT} ${cx},${BOT - LEN}`
  }
  const points = Array.from({ length: 24 }, (_, i) => i + 1)
  const label = (p: number) => fa(distance(viewer, p))
  const mine = tray(false), theirs = tray(true)

  return (
    <svg className={`nd-board${g.tall ? ' is-tall' : ''}`} viewBox={`0 0 ${W} ${H}`} role="group" aria-label="تختهٔ نرد">
      <defs>
        <pattern id="nd-khatam" width="26" height="26" patternUnits="userSpaceOnUse">
          <rect width="26" height="26" fill="#3b2113" />
          <path d="M13 1.5l3 6.2 6.8.8-5 4.7 1.4 6.7L13 16.6 6.8 19.9l1.4-6.7-5-4.7 6.8-.8z" fill="#e8d3a0" opacity=".9" />
          <path d="M13 6l1.6 3.4 3.7.5-2.7 2.5.8 3.7L13 14.2l-3.4 1.9.8-3.7-2.7-2.5 3.7-.5z" fill="#17877f" />
          <circle cx="0" cy="0" r="2" fill="#c8963e" /><circle cx="26" cy="0" r="2" fill="#c8963e" /><circle cx="0" cy="26" r="2" fill="#c8963e" /><circle cx="26" cy="26" r="2" fill="#c8963e" />
        </pattern>
        <linearGradient id="nd-wood" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#4a2a16" /><stop offset=".5" stopColor="#3a2012" /><stop offset="1" stopColor="#2b170c" /></linearGradient>
        <linearGradient id="nd-field" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#2a1a2e" /><stop offset=".5" stopColor="#211528" /><stop offset="1" stopColor="#1c1224" /></linearGradient>
        <radialGradient id="nd-glow" cx=".5" cy=".5" r=".6"><stop offset="0" stopColor="#6a4a7a" stopOpacity=".38" /><stop offset="1" stopColor="#6a4a7a" stopOpacity="0" /></radialGradient>
        <linearGradient id="nd-gold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#f2d68b" /><stop offset=".5" stopColor="#c8963e" /><stop offset="1" stopColor="#8a6a2a" /></linearGradient>
        {/* each point fades towards its tip; one gradient per colour and per row */}
        <linearGradient id="nd-ta-t" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#1fa399" /><stop offset="1" stopColor="#0e5f59" /></linearGradient>
        <linearGradient id="nd-ta-b" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stopColor="#1fa399" /><stop offset="1" stopColor="#0e5f59" /></linearGradient>
        <linearGradient id="nd-tb-t" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#f1dfb2" /><stop offset="1" stopColor="#b89b62" /></linearGradient>
        <linearGradient id="nd-tb-b" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stopColor="#f1dfb2" /><stop offset="1" stopColor="#b89b62" /></linearGradient>
        <radialGradient id="nd-ivory" cx=".35" cy=".3" r=".9"><stop offset="0" stopColor="#fffaf0" /><stop offset=".7" stopColor="#eadfc2" /><stop offset="1" stopColor="#c9b88c" /></radialGradient>
        <radialGradient id="nd-garnet" cx=".35" cy=".3" r=".9"><stop offset="0" stopColor="#c04c61" /><stop offset=".6" stopColor="#7a1f31" /><stop offset="1" stopColor="#47101c" /></radialGradient>
      </defs>
      <rect x="0" y="0" width={X0 + FW + X0} height={H} rx={g.tall ? 20 : 26} fill="url(#nd-wood)" />
      <rect x="0" y="0" width={X0 + FW + X0} height={H} rx={g.tall ? 20 : 26} fill="url(#nd-khatam)" opacity=".55" />
      <rect x="1.5" y="1.5" width={X0 + FW + X0 - 3} height={H - 3} rx={g.tall ? 19 : 25} fill="none" stroke="url(#nd-gold)" strokeWidth="3" opacity=".8" />
      <rect x={X0 - 6} y={TOP - 6} width={FW + 12} height={FH + 12} rx="10" fill="#1d1208" stroke="url(#nd-gold)" strokeWidth="3" />
      <rect x={X0} y={TOP} width={FW} height={FH} fill="url(#nd-field)" />
      <rect x={X0} y={TOP} width={FW} height={FH} fill="url(#nd-glow)" />
      <rect x={BAR_X} y={TOP} width={BAR_W} height={FH} fill="url(#nd-khatam)" />
      <rect x={BAR_X} y={TOP} width={BAR_W} height={FH} fill="none" stroke="url(#nd-gold)" strokeWidth="2" />
      {g.tall ? <>
        <rect {...{ x: theirs.x, y: theirs.y, width: theirs.w, height: theirs.h }} rx="12" className="nd-tray" />
        <rect {...{ x: mine.x, y: mine.y, width: mine.w, height: mine.h }} rx="12" className={`nd-tray${dests.has('off') ? ' nd-off-lit' : ''}`} />
      </> : <>
        <rect x="1004" y={TOP} width="86" height={FH} rx="12" className={`nd-tray${dests.has('off') ? ' nd-off-lit' : ''}`} />
        <line x1="1012" x2="1082" y1={MID} y2={MID} className="nd-tray-mid" />
      </>}
      {points.map((p) => (
        <polygon key={p} points={tri(p)} className="nd-tri" fill={`url(#nd-t${p % 2 ? 'a' : 'b'}-${onTop(p, viewer) ? 't' : 'b'})`} />
      ))}
      {points.map((p) => {
        const top = onTop(p, viewer)
        return <text key={`l${p}`} className="nd-num" x={colX(g, colOf(p))} y={top ? TOP - 12 : BOT + 28} textAnchor="middle">{label(p)}</text>
      })}

      {/* lit destinations */}
      {points.map((p) => dests.has(p) && (
        <g key={`d${p}`} className="nd-dest">
          <polygon points={tri(p)} className="nd-dest-tri" />
          <circle cx={colX(g, colOf(p))} cy={onTop(p, viewer) ? TOP + 40 : BOT - 40} r="13" className="nd-dest-dot" />
        </g>
      ))}

      {/* pieces, drawn in a fixed order so a move is a slide and not a re-insertion */}
      {[...pieces].sort((a, b) => (a.id < b.id ? -1 : 1)).map((p) => {
        const at = place.get(p.id)!
        const own = p.seat === viewer
        const top = at.last && own && p.at !== 'off'
        return (
          <Checker key={p.id} seat={p.seat} x={at.x} y={at.y} r={R} scale={at.scale} lifted={top && selected === p.at} can={top && p.at !== 'off' && origins.has(p.at)}
            hop={moving.has(p.id)} count={at.last ? at.n : undefined} />
        )
      })}

      {/* touch targets, over everything */}
      {points.map((p) => {
        const top = onTop(p, viewer), cx = colX(g, colOf(p))
        const can = origins.has(p) || dests.has(p)
        return <rect key={`t${p}`} x={cx - PW / 2} y={top ? TOP : BOT - LEN} width={PW} height={LEN} className={`nd-hit${can ? ' is-live' : ''}${origins.has(p) ? ' is-origin' : ''}`} onClick={() => onSpot(p)} />
      })}
      {origins.has('bar') && <rect x={BAR_X} y={MID} width={BAR_W} height={BOT - MID} className="nd-hit is-live is-origin" onClick={() => onSpot('bar')} />}
      <rect x={g.tall ? mine.x : 1004} y={g.tall ? mine.y - 8 : TOP} width={g.tall ? mine.w : 86} height={g.tall ? mine.h + 14 : FH} className={`nd-hit${dests.has('off') ? ' is-live' : ''}`} onClick={() => dests.has('off') && onOff()} />
    </svg>
  )
}
