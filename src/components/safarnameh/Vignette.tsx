/* Small drawn ornaments for the chapter openings: a caravan, a gate, a ship, a minaret, a mountain pass. They are our
 * own simple line drawings in the site's gold; they decorate, they do not show any real building or place. */
import type { Vignette as Kind } from '../../data/safarnameh/places'

const STROKE = { fill: 'none', stroke: 'currentColor', strokeWidth: 1.6, strokeLinecap: 'round', strokeLinejoin: 'round' } as const

export function Vignette({ kind }: { kind: Kind }) {
  return (
    <svg className="sb-vignette" viewBox="0 0 64 40" width="64" height="40" aria-hidden="true" focusable="false" {...STROKE}>
      {kind === 'gate' && <><path d="M12 38V16a20 20 0 0 1 40 0v22" /><path d="M22 38V19a10 10 0 0 1 20 0v19" /><path d="M8 38h48M32 3v5" /></>}
      {kind === 'ship' && <><path d="M8 28h48l-6 8H14z" /><path d="M32 28V5M32 6l15 16H32M30 10 18 24h12" /><path d="M4 38q6-3 12 0t12 0 12 0 12 0 12 0" /></>}
      {kind === 'minaret' && <><path d="M28 38V12h8v26M26 12h12M30 12V7a2 2 0 0 1 4 0v5M32 3v2" /><path d="M12 38v-9a9 9 0 0 1 18 0M34 38v-9a9 9 0 0 1 18 0M6 38h52" /></>}
      {kind === 'pass' && <><path d="M2 36 18 12l8 11 8-14 12 18 6-9 8 18z" /><path d="M14 18l4 3 4-4M32 12l3 4 3-3" /></>}
      {kind === 'caravan' && <><path d="M6 36h52" /><path d="M10 28c0-5 4-6 7-6 1-5 8-5 10 0 3 0 5 2 5 6M12 36l1-8M16 36l-1-8M24 36l1-8M28 36l-1-8" /><path d="M36 28c0-4 3-5 6-5 1-4 7-4 8 0 2 0 4 2 4 5M38 36l1-8M42 36l-1-8M48 36l1-8M52 36l-1-8" /></>}
    </svg>
  )
}
