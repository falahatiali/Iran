import { createFileRoute, notFound } from '@tanstack/react-router'
import { MonumentExplorer } from '../../components/monuments/MonumentExplorer'
import { monumentBySlug } from '../../data/monuments'
import { seo } from '../../lib/seo'
import { breadcrumbList, ldScript } from '../../lib/structuredData'

export const Route = createFileRoute('/monuments/$slug')({
  loader: ({ params }) => {
    const monument = monumentBySlug(params.slug)
    if (!monument) throw notFound()
    return { monument }
  },
  head: ({ loaderData }) => {
    if (!loaderData) return {}
    const m = loaderData.monument
    return {
      ...seo({
        title: `${m.name} سه‌بعدی — امروز و بازسازی‌شده`,
        description: m.metaDescription,
        path: `/monuments/${m.slug}`,
      }),
      scripts: [
        ldScript([
          breadcrumbList([
            { name: 'خانه', path: '/' },
            { name: 'بناهای سه‌بعدی ایران', path: '/monuments' },
            { name: m.name, path: `/monuments/${m.slug}` },
          ]),
        ]),
      ],
    }
  },
  component: MonumentDetailPage,
})

function MonumentDetailPage() {
  return <MonumentExplorer monument={Route.useLoaderData().monument} />
}
