/* Tactile SVG board for Twelve Men's Morris («دوز دوازده‌سنگه»).
 * 24 intersections, 40 edges (square sides + orthogonal + diagonal), glowing active mills, and >=44px hit targets. */
import { useMemo } from 'react'
import {
  EDGES, MILLS, POINT_COORDS, type MorrisLegal, type MorrisState, type Seat,
} from '../../lib/morris/rules'
import { fa } from '../../lib/format'

const PAD = 54
const STEP = 72
const VIEW = PAD * 2 + STEP * 6 // 540
const xy = (pt: number): [number, number] => [PAD + POINT_COORDS[pt][0] * STEP, PAD + POINT_COORDS[pt][1] * STEP]

export interface MorrisBoardProps {
  state: MorrisState
  mySeat: Seat | -1
  legal: MorrisLegal[]
  selected: number | null
  busy?: boolean
  onPointClick: (pt: number) => void
}

export function MorrisBoard({ state, mySeat, legal, selected, busy, onPointClick }: MorrisBoardProps) {
  const myTurn = state.phase !== 'over' && mySeat !== -1 && state.turn === mySeat && !busy

  const { legalTargets, removableSet, selectableSet } = useMemo(() => {
    const targets = new Set<number>()
    const rem = new Set<number>()
    const sel = new Set<number>()
    if (!myTurn) return { legalTargets: targets, removableSet: rem, selectableSet: sel }
    for (const m of legal) {
      if (m.type === 'place') targets.add(m.to)
      else if (m.type === 'remove') rem.add(m.at)
      else if (m.type === 'move') {
        sel.add(m.from)
        if (selected === m.from) targets.add(m.to)
      }
    }
    return { legalTargets: targets, removableSet: rem, selectableSet: sel }
  }, [legal, myTurn, selected])

  const activeMillLines = useMemo(() => {
    return state.activeMills.map((idx) => MILLS[idx]).filter(Boolean)
  }, [state.activeMills])

  return (
    <div className="mr-board-wrap">
      <svg className="mr-svg" viewBox={`0 0 ${VIEW} ${VIEW}`} role="grid" aria-label="صفحهٔ بازی دوز دوازده‌سنگه">
        <defs>
          <radialGradient id="mr-s0" cx="35%" cy="30%" r="75%">
            <stop offset="0%" stopColor="#fffdf6" />
            <stop offset="65%" stopColor="#e6d2a4" />
            <stop offset="100%" stopColor="#9e7f43" />
          </radialGradient>
          <radialGradient id="mr-s1" cx="35%" cy="30%" r="75%">
            <stop offset="0%" stopColor="#6ef2e6" />
            <stop offset="55%" stopColor="#1b8f86" />
            <stop offset="100%" stopColor="#0d3f42" />
          </radialGradient>
        </defs>

        {/* Subtle carved stone inner frame */}
        <rect x="24" y="24" width={VIEW - 48} height={VIEW - 48} rx="22" fill="rgba(255,244,214,0.025)" stroke="rgba(224,180,92,0.22)" strokeWidth="1.5" />

        {/* 40 board edges (squares + orthogonal + diagonal corner lines) */}
        {EDGES.map(([a, b]) => {
          const [x1, y1] = xy(a)
          const [x2, y2] = xy(b)
          const isDiag = POINT_COORDS[a][0] !== POINT_COORDS[b][0] && POINT_COORDS[a][1] !== POINT_COORDS[b][1]
          return <line key={`${a}-${b}`} x1={x1} y1={y1} x2={x2} y2={y2} className={`mr-edge${isDiag ? ' is-diag' : ''}`} />
        })}

        {/* Glowing completed mills from the latest turn */}
        {activeMillLines.map((line, i) => {
          const [x1, y1] = xy(line[0])
          const [x2, y2] = xy(line[2])
          return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} className="mr-mill-glow" />
        })}

        {/* 24 intersections with >=44px equivalent touch hit targets */}
        {POINT_COORDS.map((_, pt) => {
          const [cx, cy] = xy(pt)
          const cell = state.board[pt]
          const isLegalTarget = legalTargets.has(pt)
          const isRemovable = removableSet.has(pt)
          const isSelected = selected === pt
          const isSelectable = selectableSet.has(pt)
          const isLast = state.lastMove?.to === pt || state.lastMove?.at === pt
          const clickable = myTurn && (isLegalTarget || isRemovable || isSelectable)
          const cls = [
            'mr-node',
            isLegalTarget ? 'is-legal' : '',
            isSelected ? 'is-selected' : '',
            isRemovable ? 'is-removable' : '',
            !clickable ? 'is-idle' : '',
          ].filter(Boolean).join(' ')
          const label = `گره ${fa(pt + 1)}${cell === 0 ? ' (سنگ عاجی)' : cell === 1 ? ' (سنگ فیروزه‌ای)' : ' (خالی)'}`

          return (
            <g key={pt} className={cls} data-point={pt}>
              {isLast && <circle cx={cx} cy={cy} r={24} className="mr-last-ring" />}
              <circle cx={cx} cy={cy} r={isLegalTarget ? 12 : 8.5} className="mr-socket" />
              {cell !== null && (
                <circle
                  cx={cx}
                  cy={cy}
                  r={19}
                  fill={cell === 0 ? 'url(#mr-s0)' : 'url(#mr-s1)'}
                  stroke={cell === 0 ? '#6e5120' : '#082c2e'}
                  strokeWidth="2.5"
                  className="mr-stone"
                />
              )}
              <circle
                cx={cx}
                cy={cy}
                r={27}
                className="mr-hit"
                role="button"
                tabIndex={clickable ? 0 : -1}
                aria-label={label}
                onClick={() => { if (clickable) onPointClick(pt) }}
                onKeyDown={(e) => { if (clickable && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); onPointClick(pt) } }}
              />
            </g>
          )
        })}
      </svg>
    </div>
  )
}
