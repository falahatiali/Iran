import { useEffect, useState } from 'react'
import { createFileRoute, Link, notFound } from '@tanstack/react-router'
import { provincePath, provinces } from '../../../data/provinces'
import { fa } from '../../../lib/format'
import { decodeSeen, headline, parseName, SEEN_STORE, seenImagePath, seenPagePath, seenText, shared, statsOf, unpackStore } from '../../../lib/seen/model'
import { seo, SITE_URL } from '../../../lib/seo'
import { step } from '../../../lib/share/steps'
import '../../../components/seen/seen.css'

/** The page behind a shared map: its link preview is the map itself. It shows the map, lists the provinces, and
 * invites the reader to make their own; a reader who already has a map sees what the two share. One per map, so
 * out of search and never prerendered. */
export const Route = createFileRoute('/seen/map/$code')({
  validateSearch: parseName,
  loaderDeps: ({ search }) => search,
  loader: ({ params, deps }) => {
    const seen = decodeSeen(params.code)
    if (!seen) throw notFound()
    return { seen, code: params.code, name: deps.n ?? null }
  },
  head: ({ loaderData }) => {
    if (!loaderData) return {}
    const { seen, code, name } = loaderData
    const st = statsOf(seen)
    return seo({ title: headline(st, name), description: `${seenText(st, name)} نقشهٔ خودت را بساز و ببین چند درصد ایران را دیده‌ای.`, path: seenPagePath(code, name), image: SITE_URL + seenImagePath(code, 'wide', name), noindex: true })
  },
  component: function SeenMapPage() {
    const { seen, code, name } = Route.useLoaderData()
    const st = statsOf(seen)
    const [mine, setMine] = useState<{ common: number; percent: number } | null>(null)
    useEffect(() => {
      let kept: ReturnType<typeof unpackStore> = null
      try { kept = unpackStore(localStorage.getItem(SEEN_STORE)) } catch { /* storage is off */ }
      const own = kept && Object.keys(kept.seen.provinces).length > 0 ? kept.seen : null
      if (own) setMine({ common: shared(own, seen).length, percent: statsOf(own).percent })
      step('iran-seen', 'map-open', { percent: st.percent, provinces: st.count, named: !!name, has_own: !!own })
    }, [seen, name, st.percent, st.count])
    const list = provinces.filter((p) => seen.provinces[p.slug]).sort((a, b) => a.name.localeCompare(b.name, 'fa'))
    return (
      <div className="sn-root sn-shared">
        <p className="sn-kicker">{name ? `نقشهٔ ${name}` : 'نقشهٔ یک دوست'}</p>
        <h1>{name ? headline(st, name) : `دوستت ${fa(st.percent)}٪ ایران را دیده است`}</h1>
        <img className="sn-shared-img" src={seenImagePath(code, 'post', name)} alt={seenText(st, name)} width={1080} height={1350} decoding="async" />
        {mine && (
          <p className="sn-both" data-testid="seen-both">
            تو {fa(mine.percent)}٪ ایران را دیده‌ای. {mine.common > 0 ? `${fa(mine.common)} استان را هر دو دیده‌اید.` : 'هنوز استان مشترکی ندارید.'}
          </p>
        )}
        <Link to="/seen" className="sn-cta" onClick={() => step('iran-seen', 'make-own', { has_own: !!mine })}>{mine ? 'نقشهٔ خودت را کامل کن' : 'تو چند درصد؟ نقشهٔ خودت را بساز'}</Link>
        {list.length > 0 && (
          <>
            <p className="sn-hint">{fa(st.count)} از {fa(st.total)} استان{st.heritage ? ` و ${fa(st.heritage)} از ${fa(st.heritageTotal)} میراث جهانی` : ''}. دربارهٔ هر استان بخوان:</p>
            <ul className="sn-next">
              {list.map((p) => <li key={p.slug}><a href={provincePath(p.slug)}>{p.name}</a></li>)}
            </ul>
          </>
        )}
      </div>
    )
  },
})
