import { useCallback, useEffect, useMemo, useState } from 'react'
import { findGuessable, HITS_MAX, type Guessable } from '../../lib/chistan/pick'

export type { Guessable }

/** The name box: type part of a ruler's name, pick from the matches with the mouse or the arrow keys. A match the
 * hints have already ruled out by time says so, and can still be picked. */
export function Picker({ list, used, onPick, disabled, after, before }: { list: Guessable[]; used: Set<string>; onPick: (g: Guessable) => void; disabled: boolean
  /** the hints so far: the answer came to power after this year and before that one */
  after?: number; before?: number
}) {
  const [q, setQ] = useState('')
  const [active, setActive] = useState(0)
  const ruledOut = useCallback((g: Guessable) => (after !== undefined && g.start <= after) || (before !== undefined && g.start >= before), [after, before])
  const hits = useMemo(() => findGuessable(list, q, used, HITS_MAX, ruledOut), [q, list, used, ruledOut])
  useEffect(() => setActive(0), [q])
  const pick = (g: Guessable) => { onPick(g); setQ('') }
  return (
    <div className="ch-picker">
      <label htmlFor="ch-q" className="sr-only">نام فرمانروا</label>
      <input
        id="ch-q" value={q} disabled={disabled} autoComplete="off" placeholder="گمانتان کیست؟ نامش را بنویسید…"
        role="combobox" aria-expanded={hits.length > 0} aria-controls="ch-hits" aria-activedescendant={hits[active] ? `ch-h-${hits[active].id}` : undefined}
        onChange={(e) => setQ(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'ArrowDown') { e.preventDefault(); setActive((a) => Math.min(hits.length - 1, a + 1)) }
          else if (e.key === 'ArrowUp') { e.preventDefault(); setActive((a) => Math.max(0, a - 1)) }
          else if (e.key === 'Enter' && hits[active]) { e.preventDefault(); pick(hits[active]) }
        }}
      />
      {hits.length > 0 && (
        <ul id="ch-hits" role="listbox" className="ch-hits">
          {hits.map((g, i) => (
            <li key={g.id} id={`ch-h-${g.id}`} role="option" aria-selected={i === active} className={ruledOut(g) ? 'is-out' : undefined}>
              <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => pick(g)}>
                <span>{g.name}</span><small>{ruledOut(g) ? 'بیرون از بازهٔ زمانی · ' : ''}{g.dynasty}</small>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
