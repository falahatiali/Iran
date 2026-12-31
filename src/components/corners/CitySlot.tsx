/* One of the four slots of «چهار گوشهٔ من»: a type-ahead over the site's towns (an ARIA combobox: arrows move, Enter
 * picks, Escape closes). Empty is fine: the reader may not know. The towns come from the page, already loaded. */
import { useId, useMemo, useState } from 'react'
import { getProvince } from '../../data/provinces'
import { searchCities, type CityIndexRow } from '../../lib/city/search'
import { fa } from '../../lib/format'
import { placeOf, type Place } from '../../lib/corners/model'

export interface Catalog { rows: readonly CityIndexRow[]; bySlug: ReadonlyMap<string, Place> }

/** the towns that have a place on the map, searchable by slug */
export function catalogOf(rows: readonly CityIndexRow[]): Catalog {
  const withCoords = rows.filter((r) => placeOf(r))
  return { rows: withCoords, bySlug: new Map(withCoords.map((r) => [r[0], placeOf(r)!])) }
}

const provinceOf = (p: Place) => (p.province ? getProvince(p.province)?.name : undefined)

export function CitySlot({ label, number, value, catalog, onOpen, onPick }: {
  label: string
  number: number
  value: Place | null
  /** null until the town list has arrived */
  catalog: Catalog | null
  /** the reader came to this slot: time to fetch the list */
  onOpen: () => void
  onPick: (p: Place | null) => void
}) {
  const id = useId()
  const [q, setQ] = useState('')
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(0)
  const hits = useMemo(() => {
    if (!catalog || !q.trim()) return []
    return searchCities(catalog.rows, q, 6).map((h) => catalog.bySlug.get(h.slug)).filter((p): p is Place => !!p)
  }, [catalog, q])
  const none = !!catalog && q.trim().length >= 2 && hits.length === 0
  const listed = open && hits.length > 0

  const pick = (p: Place) => { onPick(p); setQ(''); setOpen(false); setActive(0) }

  return (
    <div className="cn-slot" data-filled={value ? '1' : '0'}>
      {value
        ? <span className="cn-slot-label"><b aria-hidden="true">{fa(number)}</b>{label}</span>
        : <label className="cn-slot-label" htmlFor={`${id}-in`}><b aria-hidden="true">{fa(number)}</b>{label}</label>}
      {value ? (
        <div className="cn-picked">
          <span><strong>{value.name}</strong>{provinceOf(value) && <small>استان {provinceOf(value)}</small>}</span>
          <button type="button" className="cn-link" onClick={() => onPick(null)} aria-label={`${label}: ${value.name} را بردار`}>بردار</button>
        </div>
      ) : (
        <div className="cn-field">
          <input id={`${id}-in`} type="text" role="combobox" aria-expanded={listed} aria-controls={`${id}-list`} aria-autocomplete="list" aria-activedescendant={listed ? `${id}-o${active}` : undefined}
            value={q} placeholder="نام شهر یا روستا؛ نمی‌دانی؟ خالی بگذار" autoComplete="off" enterKeyHint="search"
            onFocus={() => { onOpen(); setOpen(true) }} onBlur={() => setOpen(false)}
            onChange={(e) => { setQ(e.target.value); setOpen(true); setActive(0) }}
            onKeyDown={(e) => {
              if (e.key === 'ArrowDown' && hits.length) { e.preventDefault(); setActive((a) => (a + 1) % hits.length) }
              else if (e.key === 'ArrowUp' && hits.length) { e.preventDefault(); setActive((a) => (a + hits.length - 1) % hits.length) }
              else if (e.key === 'Enter' && listed) { e.preventDefault(); pick(hits[active]) }
              else if (e.key === 'Escape') setOpen(false)
            }} />
          <ul id={`${id}-list`} role="listbox" aria-label={`پیشنهادها برای ${label}`} hidden={!listed}>
            {hits.map((p, i) => (
              <li key={p.slug} id={`${id}-o${i}`} role="option" aria-selected={i === active} onMouseDown={(e) => { e.preventDefault(); pick(p) }}>
                <b>{p.name}</b>{provinceOf(p) && <small>استان {provinceOf(p)}</small>}
              </li>
            ))}
          </ul>
          {none && <p className="cn-note" role="status">شهری با این نام در فهرست ما نیست. شکل دیگر نامش را امتحان کن، یا خالی بگذار.</p>}
        </div>
      )}
    </div>
  )
}
