import { createFileRoute, notFound } from '@tanstack/react-router'
import { QabalehCasePage } from '../../components/qabaleh/QabalehView'
import { getCase, KINDS } from '../../data/qabaleh/files'
import { seo } from '../../lib/seo'

/** One case file of the «قباله‌خانه». */
export const Route = createFileRoute('/qabaleh/$slug')({
  loader: ({ params }) => { if (!getCase(params.slug)) throw notFound(); return { slug: params.slug } },
  head: ({ params }) => {
    const c = getCase(params.slug)
    const d = c ? `${KINDS[c.kind]}: ${c.line}` : ''
    return seo({
      title: c ? `${c.title}: سند شمارهٔ ${c.no} کاولی` : 'قباله‌خانه',
      description: d.length > 155 ? `${d.slice(0, 154).replace(/\s\S*$/, '')}…` : d.length < 120 ? `${d} آنچه سند می‌گوید و خوانش ما جدا است.` : d,
      path: `/qabaleh/${params.slug}`,
    })
  },
  component: function CaseRoute() { return <QabalehCasePage slug={Route.useLoaderData().slug} /> },
})
