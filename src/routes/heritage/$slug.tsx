import { createFileRoute, notFound } from '@tanstack/react-router'
import { HeritagePage } from '../../components/heritage/HeritagePages'
import { heritageBySlug } from '../../data/heritage'
import { seo } from '../../lib/seo'
import { breadcrumbList, ldScript } from '../../lib/structuredData'

export const Route = createFileRoute('/heritage/$slug')({
  loader: ({ params }) => {
    const site = heritageBySlug(params.slug)
    if (!site) throw notFound()
    return { site }
  },
  head: ({ loaderData: d }) => {
    if (!d) return {}
    const h = d.site
    return {
      ...seo({
        title: `${h.name}: میراث جهانی ایران`,
        description: `${h.name}، ${h.provinces.length ? h.provinces.join('، ') : 'ایران'}: ${h.period}. ${h.text[0]}`,
        path: `/heritage/${h.slug}`,
      }),
      scripts: [ldScript([breadcrumbList([{ name: 'خانه', path: '/' }, { name: 'گنج‌نامهٔ میراث', path: '/heritage' }, { name: h.name, path: `/heritage/${h.slug}` }])])],
    }
  },
  component: Page,
})

function Page() {
  return <HeritagePage site={Route.useLoaderData().site} />
}
