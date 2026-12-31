/* «میان من و تو»: pick two towns, see the straight-line distance, the midpoint and the town nearest to it. Nothing is
 * stored; the two towns travel in the link (?a=…&b=…). Model: lib/between; town picker shared with «چهار گوشهٔ من». */
import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link, useNavigate } from '@tanstack/react-router'
import { loadCityIndex } from '../../lib/city/indexClient'
import { between, kmText, STRAIGHT_NOTE } from '../../lib/between/model'
import { fa } from '../../lib/format'
import type { Place } from '../../lib/corners/model'
import { step } from '../../lib/share/steps'
import { catalogOf, CitySlot, type Catalog } from '../corners/CitySlot'
import '../corners/corners.css'
import './between.css'

export function BetweenPage({ a, b }: { a?: string; b?: string }) {
  const navigate = useNavigate()
  const [catalog, setCatalog] = useState<Catalog | null>(null)
  const [failed, setFailed] = useState(false)
  const load = useCallback(() => { if (!catalog) loadCityIndex().then((rows) => setCatalog(catalogOf(rows)), () => setFailed(true)) }, [catalog])
  useEffect(() => { step('between', 'open'); if (a || b) load() }, []) // eslint-disable-line react-hooks/exhaustive-deps
  const pa = a && catalog ? catalog.bySlug.get(a) ?? null : null
  const pb = b && catalog ? catalog.bySlug.get(b) ?? null : null
  const go = (next: { a?: string; b?: string }) => navigate({ to: '/between', search: next, replace: true })
  const result = useMemo(() => (pa && pb && catalog && pa.slug !== pb.slug ? between(pa, pb, [...catalog.bySlug.values()]) : null), [pa, pb, catalog])
  useEffect(() => { if (result) step('between', 'made') }, [result])
  const slot = (label: string, n: number, v: Place | null, key: 'a' | 'b') => (
    <CitySlot label={label} number={n} value={v} catalog={catalog} onOpen={load} onPick={(p) => go({ a, b, [key]: p?.slug })} />
  )
  return (
    <main className="bt-root">
      <header className="bt-hero">
        <p className="cn-kicker">میان من و تو</p>
        <h1>وسطِ راهِ دو شهر کجاست؟</h1>
        <p>دو شهر یا روستا را بنویس تا ببینی فاصلهٔ مستقیمشان چقدر است، نقطهٔ میانه کجا می‌افتد و نزدیک‌ترین شهر به آن نقطه کدام است. می‌توانی پیوند را برای دوستت بفرستی؛ چیزی ذخیره نمی‌شود.</p>
      </header>
      <div className="bt-slots">{slot('شهر نخست', 1, pa, 'a')}{slot('شهر دوم', 2, pb, 'b')}</div>
      {failed ? <p role="alert">فهرست شهرها بارگذاری نشد؛ صفحه را دوباره باز کن.</p> : null}
      {pa && pb && pa.slug === pb.slug ? <p className="bt-note" role="status">هر دو یک شهرند؛ شهر دومی انتخاب کن.</p> : null}
      {result ? (
        <section className="bt-result" aria-live="polite" aria-labelledby="bt-h">
          <h2 id="bt-h">{pa!.name} تا {pb!.name}</h2>
          <p><b data-testid="bt-km">{kmText(result.km, fa)}</b> در خط مستقیم؛ هر نیمه حدود {kmText(result.km / 2, fa)}.</p>
          <p>نقطهٔ میانه: عرض {fa(result.mid.lat.toFixed(2))}، طول {fa(result.mid.lon.toFixed(2))}.</p>
          {result.near ? (
            <p data-testid="bt-near">نزدیک‌ترین جا به آن نقطه: <Link to="/city/$slug" params={{ slug: result.near.place.slug }}>{result.near.place.name}</Link>، حدود {kmText(result.near.km, fa)} از نقطهٔ میانه.</p>
          ) : null}
          <p className="bt-fine">{STRAIGHT_NOTE}</p>
        </section>
      ) : null}
    </main>
  )
}
