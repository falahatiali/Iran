/* One slot of the passport book: an inked stamp once earned, an empty dashed ring before. Drawn here (no images). */
import type { CSSProperties, ReactNode } from 'react'

/** a small fixed tilt per stamp, so a page of stamps looks hand-pressed but never moves between renders */
function tilt(seed: string): number {
  let h = 0
  for (const ch of seed) h = (h * 31 + ch.charCodeAt(0)) | 0
  return (Math.abs(h) % 17) - 8
}

const FA_DATE = typeof Intl !== 'undefined' ? new Intl.DateTimeFormat('fa-IR-u-ca-persian', { day: 'numeric', month: 'long', year: 'numeric' }) : null
/** the Solar Hijri date a stamp was earned (browser only: the passport never renders on the server) */
export const stampDate = (at: number) => FA_DATE?.format(at) ?? ''

export interface StampProps {
  id: string
  name: string
  sub?: string
  href: string
  accent?: string
  /** when it was earned; undefined for an empty slot, null while the passport is still loading */
  earnedAt?: number | null
  glyph?: ReactNode
}

export function Stamp({ id, name, sub, href, accent, earnedAt, glyph }: StampProps) {
  const filled = typeof earnedAt === 'number'
  const style = { '--accent': accent ?? '#d9b45a', '--tilt': `${tilt(id)}deg` } as CSSProperties
  return (
    <li className="pp-slot" data-filled={filled || undefined} data-stamp={id} style={style}>
      <a href={href} className="pp-slot-link" aria-label={`${name}${filled ? ' · مُهر خورده' : ' · هنوز مُهر نخورده'}`}>
        <span className="pp-stamp" aria-hidden="true">
          <svg viewBox="0 0 100 100" className="pp-stamp-ring">
            <circle cx="50" cy="50" r="46" />
            <circle cx="50" cy="50" r="40" className="pp-stamp-inner" />
            {filled && <path d="M50 18l6 14 14 6-14 6-6 14-6-14-14-6 14-6z" className="pp-stamp-star" />}
          </svg>
          {glyph && <span className="pp-stamp-glyph">{glyph}</span>}
        </span>
        <span className="pp-slot-name">{name}</span>
        {sub && <span className="pp-slot-sub">{sub}</span>}
        {filled && <span className="pp-slot-date">{stampDate(earnedAt)}</span>}
      </a>
    </li>
  )
}
