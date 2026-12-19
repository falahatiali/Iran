import { createFileRoute, notFound } from '@tanstack/react-router'
import { libraryHead } from '../../../../../../components/library/head'
import { MasnaviSectionPage } from '../../../../../../components/library/masnavi/MasnaviSectionPage'
import { isValidMasnaviRef, masnaviSectionPath } from '../../../../../../data/library/masnavi/paths'
import { loadMasnaviSection } from '../../../../../../data/library/masnavi/repository'
import { faNum } from '../../../../../../lib/verseReader'
import { seo } from '../../../../../../lib/seo'
import { masnaviSectionDescription } from '../../../../../../lib/persianStyle/libraryMeta'

export const Route = createFileRoute('/library/masnavi/daftar/$d/section/$n')({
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
    const d = Number(params.d)
    const n = Number(params.n)
    if (!isValidMasnaviRef(d, n)) throw notFound()
    const section = await loadMasnaviSection(d, n)
    if (!section) throw notFound()
    return { section }
  },
  head: ({ loaderData }) => {
    const sec = loaderData?.section
    if (!sec) return {}
    const s = seo({
      title: `${sec.title} (دفتر ${faNum(sec.d)}) · مثنوی معنوی مولانا`,
      description: masnaviSectionDescription(sec.d, sec.n, sec.title),
      path: masnaviSectionPath(sec.d, sec.n),
      image: '/media/library/og-masnavi.jpg',
    })
    return libraryHead(s)
  },
  component: function RouteComponent() {
    const { section } = Route.useLoaderData()
    const search = Route.useSearch()
    const initialFocus = search.focus === '1'
    const initialBayt = search.bayt && Number.isInteger(search.bayt) && search.bayt >= 1 ? search.bayt - 1 : 0
    return <MasnaviSectionPage section={section} initialFocus={initialFocus} initialBayt={initialBayt} />
  },
})
