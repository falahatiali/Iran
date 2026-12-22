import { createFileRoute, notFound } from '@tanstack/react-router'
import { libraryHead } from '../../../../../../components/library/head'
import { KhamsehSectionPage } from '../../../../../../components/library/khamseh/KhamsehSectionPage'
import { khamsehBookMeta } from '../../../../../../data/library/khamseh'
import { isValidKhamsehRef, khamsehSectionPath } from '../../../../../../data/library/khamseh/paths'
import { loadKhamsehSection } from '../../../../../../data/library/khamseh/repository'
import { seo } from '../../../../../../lib/seo'
import { khamsehSectionDescription } from '../../../../../../lib/persianStyle/libraryMeta'

export const Route = createFileRoute('/library/khamseh/ganj/$g/section/$n')({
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
    const g = Number(params.g)
    const n = Number(params.n)
    if (!isValidKhamsehRef(g, n)) throw notFound()
    const section = await loadKhamsehSection(g, n)
    if (!section) throw notFound()
    return { section }
  },
  head: ({ loaderData }) => {
    const sec = loaderData?.section
    if (!sec) return {}
    const bookTitle = khamsehBookMeta(sec.g)?.title ?? 'خمسهٔ نظامی'
    const s = seo({
      title: `${sec.title} (${bookTitle}) · خمسهٔ نظامی گنجوی`,
      description: khamsehSectionDescription(sec.g, bookTitle, sec.n, sec.title),
      path: khamsehSectionPath(sec.g, sec.n),
      image: '/media/library/og-khamseh.jpg',
    })
    return libraryHead(s)
  },
  component: function RouteComponent() {
    const { section } = Route.useLoaderData()
    const search = Route.useSearch()
    const initialFocus = search.focus === '1'
    const initialBayt = search.bayt && Number.isInteger(search.bayt) && search.bayt >= 1 ? search.bayt - 1 : 0
    return <KhamsehSectionPage section={section} initialFocus={initialFocus} initialBayt={initialBayt} />
  },
})
