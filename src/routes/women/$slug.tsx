import { createFileRoute, notFound } from '@tanstack/react-router'
import { WomanPage } from '../../components/women/WomenPages'
import { womanBySlug } from '../../data/women'
import { womanDescription } from '../../data/women/description'
import { seo } from '../../lib/seo'
import { breadcrumbList, ldScript } from '../../lib/structuredData'

export const Route = createFileRoute('/women/$slug')({
  loader: ({ params }) => {
    const woman = womanBySlug(params.slug)
    if (!woman) throw notFound()
    return { woman }
  },
  head: ({ loaderData: d }) => {
    if (!d) return {}
    const w = d.woman
    return {
      ...seo({ title: `${w.name}: بانوان ایران‌زمین`, description: womanDescription(w), path: `/women/${w.slug}` }),
      scripts: [ldScript([breadcrumbList([{ name: 'خانه', path: '/' }, { name: 'بانوان ایران‌زمین', path: '/women' }, { name: w.name, path: `/women/${w.slug}` }])])],
    }
  },
  component: Page,
})

function Page() {
  return <WomanPage woman={Route.useLoaderData().woman} />
}
