import { createFileRoute } from '@tanstack/react-router'
import { BirthYearPage } from '../../components/retention/BirthYearPage'
import { seo } from '../../lib/seo'
import { fa } from '../../lib/format'
import { getBirthYear } from '../../server/retentionApi'
import type { YearQuery } from '../../lib/retention/year'

type Search = { y?: number; c?: 'g' }

/** «سال تولدت در تاریخ ایران». The year lives only in the address the reader chose to open. */
export const Route = createFileRoute('/birthday/year')({
  validateSearch: (s: Record<string, unknown>): Search => {
    const y = Number(s.y)
    return Number.isInteger(y) && y > 0 && y < 10000 ? { y, ...(s.c === 'g' ? { c: 'g' as const } : {}) } : {}
  },
  loaderDeps: ({ search }) => search,
  loader: async ({ deps }) => {
    if (!deps.y) return { query: null, data: null }
    const query: YearQuery = { calendar: deps.c === 'g' ? 'gregorian' : 'jalali', year: deps.y }
    return { query, data: await getBirthYear({ data: { y: deps.y, c: deps.c } }) }
  },
  head: ({ loaderData }) => seo({
    title: loaderData?.data ? `سال ${fa(loaderData.data.year)} در تاریخ ایران` : 'سال تولدت در تاریخ ایران',
    description: 'سال تولدت را بنویس و ببین در آن سال در تاریخ ایران چه گذشت و چه کسی بر ایران فرمان می‌راند؛ همه از رویدادها و فرمانروایان منبع‌دار سایت.',
    path: '/birthday/year',
    noindex: !!loaderData?.query,
  }),
  component: function BirthYear() {
    const { query, data } = Route.useLoaderData()
    return <BirthYearPage query={query} data={data} />
  },
})
