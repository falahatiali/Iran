import { createFileRoute, notFound } from '@tanstack/react-router'
import { InscriptionPage } from '../../components/inscriptions/InscriptionPages'
import { inscriptionBySlug } from '../../data/inscriptions'
import { inscriptionDescription } from '../../data/inscriptions/description'
import { seo } from '../../lib/seo'
import { breadcrumbList, ldScript } from '../../lib/structuredData'

export const Route = createFileRoute('/inscriptions/$slug')({
  loader: ({ params }) => {
    const item = inscriptionBySlug(params.slug)
    if (!item) throw notFound()
    return { item }
  },
  head: ({ loaderData: d }) => {
    if (!d) return {}
    const i = d.item
    return {
      ...seo({ title: `${i.name}: سنگ‌نبشته‌ها`, description: inscriptionDescription(i), path: `/inscriptions/${i.slug}` }),
      scripts: [ldScript([breadcrumbList([{ name: 'خانه', path: '/' }, { name: 'سنگ‌نبشته‌ها', path: '/inscriptions' }, { name: i.name, path: `/inscriptions/${i.slug}` }])])],
    }
  },
  component: Page,
})

function Page() {
  return <InscriptionPage item={Route.useLoaderData().item} />
}
