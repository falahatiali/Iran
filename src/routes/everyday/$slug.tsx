import { createFileRoute, notFound } from '@tanstack/react-router'
import { PeriodPage } from '../../components/everyday/EverydayPages'
import { periodBySlug } from '../../data/everyday'
import { periodDescription } from '../../data/everyday/description'
import { seo } from '../../lib/seo'
import { breadcrumbList, ldScript } from '../../lib/structuredData'

export const Route = createFileRoute('/everyday/$slug')({
  loader: ({ params }) => {
    const period = periodBySlug(params.slug)
    if (!period) throw notFound()
    return { period }
  },
  head: ({ loaderData: d }) => {
    if (!d) return {}
    const p = d.period
    return {
      ...seo({ title: `${p.name}: زندگی مردم`, description: periodDescription(p), path: `/everyday/${p.slug}` }),
      scripts: [ldScript([breadcrumbList([{ name: 'خانه', path: '/' }, { name: 'روزگار مردم', path: '/everyday' }, { name: p.name, path: `/everyday/${p.slug}` }])])],
    }
  },
  component: Page,
})

function Page() {
  return <PeriodPage period={Route.useLoaderData().period} />
}
