import { useEffect, useMemo, useState } from 'react'
import { normalize } from '../../lib/search'

export type Guessable = { id: string; name: string; dynasty: string; start: number }

/** The name box: type part of a ruler's name, pick from the matches with the mouse or the arrow keys. */
export function Picker({ list, used, onPick, disabled }: { list: Guessable[]; used: Set<string>; onPick: (g: Guessable) => void; disabled: boolean }) {
  const [q, setQ] = useState('')
  const [active, setActive] = useState(0)
  const hits = useMemo(() => {
    const n = normalize(q)
    if (!n) return []
    return list.filter((g) => !used.has(g.id) && normalize(g.name).includes(n)).slice(0, 8)
  }, [q, list, used])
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
            <li key={g.id} id={`ch-h-${g.id}`} role="option" aria-selected={i === active}>
              <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => pick(g)}>
                <span>{g.name}</span><small>{g.dynasty}</small>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
