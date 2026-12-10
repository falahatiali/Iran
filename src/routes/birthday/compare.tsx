import { createFileRoute } from '@tanstack/react-router'
import { ComparePage } from '../../components/retention/ComparePage'
import { parseCompare } from '../../lib/retention/compare'
import { seo } from '../../lib/seo'
import { getCompare } from '../../server/retentionApi'

/** «تولدهای ما». The people live only in the link (`p=name~MM-DD|…`); the page with them is never indexed. */
export const Route = createFileRoute('/birthday/compare')({
  validateSearch: (s: Record<string, unknown>): { p?: string } => (typeof s.p === 'string' && s.p.length <= 400 ? { p: s.p } : {}),
  loaderDeps: ({ search }) => ({ p: search.p }),
  loader: async ({ deps }) => {
    const people = parseCompare(deps.p)
    // one person (from «کنار هم بگذار» on a birthday) only fills the form's first row
    return { people, prefill: people ?? parseCompare(deps.p, 1) ?? [], columns: people ? await getCompare({ data: { p: deps.p } }) : null }
  },
  head: ({ loaderData }) => seo({
    title: 'تولدهای ما در تاریخ ایران',
    description: 'زادروز خودت و دوستان و خانواده‌ات را کنار هم بگذار و ببین هر کدام از این روزها در تاریخ ایران چه دیده است؛ همه از رویدادهای منبع‌دار سایت.',
    path: '/birthday/compare',
    image: '/og/compare/all.jpg',
    noindex: !!loaderData?.people,
  }),
  component: function Compare() {
    const { people, prefill, columns } = Route.useLoaderData()
    return <ComparePage people={people} prefill={prefill} columns={columns} />
  },
})
