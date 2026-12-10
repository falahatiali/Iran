import { useEffect, useId, useRef, useState } from 'react'
import { searchCities, type CityHit, type CityIndexRow } from '../../lib/city/search'
import { cityPath } from '../../data/cities'
import { getProvince } from '../../data/provinces'
import { fa } from '../../lib/format'
import { mutate } from '../comments/call'
import { logCityRequest } from '../../server/cityRequestsApi'

let indexPromise: Promise<CityIndexRow[]> | null = null
/** the slim index is fetched once, the first time the reader uses the search */
function loadIndex(): Promise<CityIndexRow[]> {
  indexPromise ??= fetch('/data/cities-index.json').then((r) => {
    if (!r.ok) throw new Error(`cities index ${r.status}`)
    return r.json() as Promise<{ cities: CityIndexRow[] }>
  }).then((d) => d.cities)
  return indexPromise
}

export function CitySearch() {
  const id = useId()
  const [q, setQ] = useState('')
  const [rows, setRows] = useState<CityIndexRow[] | null>(null)
  const [failed, setFailed] = useState(false)
  const logged = useRef(new Set<string>())

  useEffect(() => {
    if (!q || rows) return
    loadIndex().then(setRows, () => setFailed(true))
  }, [q, rows])

  const hits: CityHit[] = rows && q.trim() ? searchCities(rows, q) : []
  const none = !!rows && q.trim().length >= 2 && hits.length === 0

  // a search that finds nothing is logged once per text, so Ali can see which cities people look for
  useEffect(() => {
    if (!none) return
    const text = q.trim()
    const t = setTimeout(() => {
      if (logged.current.has(text)) return
      logged.current.add(text)
      void mutate(logCityRequest, { kind: 'unmatched', query: text })
    }, 1500)
    return () => clearTimeout(t)
  }, [none, q])

  return (
    <div className="dig-search" role="search" data-testid="city-search">
      <label htmlFor={id} className="dig-search-label">نام شهرت را بنویس</label>
      <input id={id} type="search" value={q} onChange={(e) => setQ(e.target.value)} onFocus={() => { if (!rows) loadIndex().then(setRows, () => setFailed(true)) }}
        placeholder="مثلاً: یزد، نیشابور، آب‌پخش" autoComplete="off" enterKeyHint="search" aria-controls={`${id}-results`} />
      <div id={`${id}-results`} aria-live="polite">
        {failed && <p className="dig-search-note">فهرست شهرها بارگیری نشد؛ صفحه را دوباره باز کن.</p>}
        {hits.length > 0 && (
          <ul className="dig-search-results">
            {hits.map((h) => {
              const p = h.province ? getProvince(h.province) : undefined
              return (
                <li key={h.slug}>
                  <a href={cityPath(h.slug)}>
                    <b>{h.name}</b>
                    {p && <small>استان {p.name}</small>}
                    {h.pop != null && <small>جمعیت {fa(h.pop)} نفر</small>}
                  </a>
                </li>
              )
            })}
          </ul>
        )}
        {none && <p className="dig-search-note">شهری با این نام در فهرست ما پیدا نشد. اگر نام شهر یا روستایی در ایران است، آن را یادداشت کردیم تا بررسی کنیم.</p>}
      </div>
    </div>
  )
}
