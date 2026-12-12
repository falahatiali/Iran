/* A medal, drawn in code (no image files): a rim for the era, a disc, and the emblem of the dynasty.
 * The metal comes from the grade (CSS in medals.css); a medal not yet earned is drawn dark and still. */
import type { ReactNode } from 'react'
import type { RimId } from '../../lib/medals/catalog'
import type { Grade } from '../../lib/medals/rules'
import { A, B, C, polar, pt, range } from './draw'

function Rim({ id }: { id: RimId }) {
  switch (id) {
    case 'merlons': {
      const d = range(24).flatMap((i) => [[6.2, 74, 78], [4.1, 78, 82], [2, 82, 86]].map(([w, r0, r1]) => {
        const a = i * 15
        const ps = [polar(r0, a - w), polar(r1, a - (w * r0) / r1), polar(r1, a + (w * r0) / r1), polar(r0, a + w)]
        return `M${ps.map(pt).join('L')}Z`
      })).join('')
      return <path d={d} fill={A} />
    }
    case 'beads': return <>{range(30).map((i) => { const [x, y] = polar(82, i * 12); return <circle key={i} cx={x} cy={y} r="3.2" fill={A} /> })}</>
    case 'teeth': return <path d={range(36).map((i) => `M${pt(polar(75, i * 10 - 4))}L${pt(polar(87, i * 10))}L${pt(polar(75, i * 10 + 4))}Z`).join('')} fill={A} />
    case 'scallop': return <path d={range(32).map((i) => `M${pt(polar(76, i * 11.25 - 4.2))}Q${pt(polar(92, i * 11.25))} ${pt(polar(76, i * 11.25 + 4.2))}Z`).join('')} fill={A} />
    case 'star': return <>{range(16).map((i) => { const [x, y] = polar(83, i * 22.5); return <rect key={i} x={x - 3.2} y={y - 3.2} width="6.4" height="6.4" fill={A} transform={`rotate(${i * 22.5 + 45} ${x} ${y})`} /> })}</>
  }
}

export interface MedalFrameProps {
  rim: RimId
  /** 0 = not earned (dark); 1 bronze, 2 silver, 3 gold */
  grade: Grade | 0
  size?: number
  className?: string
  /** the accessible name; the drawing is decoration when omitted */
  label?: string
  /** the emblem, drawn in the disc */
  children: ReactNode
}

/** The medal without its emblem: for the few places that draw only the emblems they need (the home page's teaser). */
export function MedalFrame({ rim, grade, size = 120, className, label, children }: MedalFrameProps) {
  return (
    <svg className={className ? `md ${className}` : 'md'} data-grade={grade} viewBox="0 0 200 200" width={size} height={size} role={label ? 'img' : undefined} aria-label={label} aria-hidden={label ? undefined : true} focusable="false">
      <circle cx="100" cy="100" r="96" fill={B} />
      <circle cx="100" cy="100" r="93" fill="none" stroke={C} strokeWidth="1" />
      <Rim id={rim} />
      <circle cx="100" cy="100" r="72" fill={C} />
      <circle cx="100" cy="100" r="69" fill="none" stroke={B} strokeWidth=".8" />
      {children}
    </svg>
  )
}

