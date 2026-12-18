import { createFileRoute, notFound } from '@tanstack/react-router'
import { libraryHead } from '../../../../components/library/head'
import { ShamsDetailPage } from '../../../../components/library/shams/ShamsDetailPage'
import { SHAMS_COUNT, shamsGhazalPath } from '../../../../data/library/shams/paths'
import { loadShamsGhazal } from '../../../../data/library/shams/repository'
import { faNum } from '../../../../lib/verseReader'
import { seo } from '../../../../lib/seo'

export const Route = createFileRoute('/library/shams/ghazal/$n')({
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
    if (!Number.isInteger(n) || n < 1 || n > SHAMS_COUNT) throw notFound()
    const ghazal = await loadShamsGhazal(n)
    if (!ghazal) throw notFound()
    return { ghazal }
  },
  head: ({ loaderData }) => {
    const g = loaderData?.ghazal
    if (!g) return {}
    const first = g.bayts[0]?.l[0] ?? ''
    const s = seo({
      title: `غزل شمارهٔ ${faNum(g.n)} دیوان شمس: ${first} · مولانا`,
      description: `متن کامل غزل شمارهٔ ${faNum(g.n)} دیوان شمس مولانا («${first}») با حالت کتاب‌خوان فوکوس بیت‌به‌بیت، معنی هر بیت و واژه‌نامهٔ عرفانی.`,
      path: shamsGhazalPath(g.n),
      image: '/media/library/og-shams.jpg',
    })
    return libraryHead(s)
  },
  component: function RouteComponent() {
    const { ghazal } = Route.useLoaderData()
    const search = Route.useSearch()
    const initialFocus = search.focus === '1'
    const initialBayt = search.bayt && Number.isInteger(search.bayt) && search.bayt >= 1 ? search.bayt - 1 : 0
    return <ShamsDetailPage ghazal={ghazal} initialFocus={initialFocus} initialBayt={initialBayt} />
  },
})
