import { createFileRoute, notFound } from '@tanstack/react-router'
import { libraryHead } from '../../../../components/library/head'
import { GhazalDetailPage } from '../../../../components/library/ghazaliyat/GhazalDetailPage'
import { GHAZALIYAT_COUNT, saadiGhazalPath } from '../../../../data/library/ghazaliyat'
import { loadSaadiGhazal } from '../../../../data/library/ghazaliyat/repository'
import { faNum } from '../../../../lib/verseReader'
import { seo } from '../../../../lib/seo'
import { saadiGhazalDescription } from '../../../../lib/persianStyle/libraryMeta'

export const Route = createFileRoute('/library/ghazaliyat/ghazal/$n')({
  validateSearch: (search: Record<string, unknown>): { focus?: '1'; bayt?: number } => {
    const out: { focus?: '1'; bayt?: number } = {}
    if (search.focus === '1' || search.focus === 1 || search.focus === true) out.focus = '1'
    if (typeof search.bayt === 'string' || typeof search.bayt === 'number') {
      const b = Number(search.bayt)
      if (Number.isInteger(b) && b >= 1) out.bayt = b
    }
    return out
  },
  loader: async ({ params }) => {
    const n = Number(params.n)
    if (!Number.isInteger(n) || n < 1 || n > GHAZALIYAT_COUNT) throw notFound()
    const ghazal = await loadSaadiGhazal(n)
    if (!ghazal) throw notFound()
    return { ghazal }
  },
  head: ({ loaderData }) => {
    const g = loaderData?.ghazal
    if (!g) return {}
    const first = g.bayts[0]?.l[0] ?? ''
    const s = seo({
      title: `غزل شمارهٔ ${faNum(g.n)} سعدی: ${first} · دیوان و غزلیات سعدی`,
      description: saadiGhazalDescription(g.n, first),
      path: saadiGhazalPath(g.n),
      image: '/media/library/og-ghazaliyat.jpg',
    })
    return libraryHead(s)
  },
  component: function RouteComponent() {
    const { ghazal } = Route.useLoaderData()
    const search = Route.useSearch()
    const initialFocus = search.focus === '1'
    const initialBayt = search.bayt && Number.isInteger(search.bayt) && search.bayt >= 1 ? search.bayt - 1 : 0
    return <GhazalDetailPage ghazal={ghazal} initialFocus={initialFocus} initialBayt={initialBayt} />
  },
})
