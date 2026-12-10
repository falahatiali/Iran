/* The search box of «نام تو در تاریخ»: offers names as the reader types, opens the name's page on a match and
 * otherwise the search page's answer for a name we do not hold. The typed name never leaves the address bar. */
import { useId, useMemo, useState } from 'react'
import { Link, useNavigate } from '@tanstack/react-router'
import { exactName, MAX_NAME_LENGTH, parseNameQuery, suggestNames, type NameIndexItem } from '../../lib/names/match'
import { track } from '../../lib/engagement'
import { getNameIndex } from '../../server/namesApi'

/** `index` is the dataset's index when the page already has it; otherwise it is fetched on first focus */
export function NameSearch({ index: given, initial = '' }: { index?: NameIndexItem[]; initial?: string }) {
  const [index, setIndex] = useState<NameIndexItem[]>(given ?? [])
  const [q, setQ] = useState(initial)
  const [open, setOpen] = useState(false)
  const navigate = useNavigate()
  const listId = useId()
  const offers = useMemo(() => (q.trim() ? suggestNames(q, index, 6) : []), [q, index])

  function submit(e: React.FormEvent) {
    e.preventDefault()
    const name = parseNameQuery(q)
    if (!name) return
    setOpen(false)
    const hit = exactName(name, index)
    // without the index yet, /name?q= finds the name on the server
    track('name_search', { outcome: hit ? 'found' : index.length ? 'unknown' : 'server' })
    if (hit) void navigate({ to: '/name/$slug', params: { slug: hit.slug } })
    else void navigate({ to: '/name', search: { q: name } })
  }

  return (
    <form className="nm-search" role="search" onSubmit={submit} onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false) }}>
      <label className="sr-only" htmlFor={`${listId}-q`}>نامت را بنویس</label>
      <input id={`${listId}-q`} className="nm-input" name="q" value={q} maxLength={MAX_NAME_LENGTH} autoComplete="off" spellCheck={false}
        placeholder="نامت را بنویس، مثلاً سیاوش" enterKeyHint="search" dir="auto"
        role="combobox" aria-expanded={open && offers.length > 0} aria-controls={listId} aria-autocomplete="list"
        onChange={(e) => { setQ(e.target.value); setOpen(true) }} onFocus={() => { setOpen(true); if (!given && !index.length) getNameIndex().then(setIndex).catch(() => undefined) }} />
      <button type="submit" className="nm-go">بگرد</button>
      {open && offers.length > 0 && (
        <div className="nm-suggest" id={listId} role="listbox" aria-label="نام‌های نزدیک">
          {offers.map((n) => (
            <Link key={n.slug} role="option" aria-selected={false} to="/name/$slug" params={{ slug: n.slug }} onClick={() => setOpen(false)}>
              <b>{n.name}</b>
              <small>{n.meaning ?? n.latin[0]}</small>
            </Link>
          ))}
        </div>
      )}
    </form>
  )
}
