import { createFileRoute, notFound } from '@tanstack/react-router'
import { LifePage } from '../../components/life/LifePage'
import { bornLabel, lifeImagePath, lifePagePath } from '../../lib/life/model'
import { SITE_URL, seo } from '../../lib/seo'
import { getLifeLine } from '../../server/lifeApi'

/** The life line of one birth year (`1365`, or `1986g` for a Gregorian year). One per year a reader chose to open,
 * so out of search and never prerendered; its link preview is the year's card. */
export const Route = createFileRoute('/life/$year')({
  loader: async ({ params }) => {
    const line = await getLifeLine({ data: { year: params.year } })
    if (!line) throw notFound()
    return { line }
  },
  head: ({ loaderData }) => (loaderData ? seo({
    title: `زندگی من کنار تاریخ ایران (${bornLabel(loaderData.line)})`,
    description: `از ${loaderData.line.born.toLocaleString('fa-IR', { useGrouping: false })} تا امروز، ${loaderData.line.total.toLocaleString('fa-IR')} رویداد منبع‌دار تاریخ ایران، کنار سن کسی که آن سال به دنیا آمد. خط زندگی خودت را بساز.`,
    path: lifePagePath(loaderData.line.query), image: SITE_URL + lifeImagePath(loaderData.line.query, 'wide'), noindex: true,
  }) : {}),
  component: function LifeYearRoute() {
    const { line } = Route.useLoaderData()
    return <LifePage key={line.born} line={line} thisJalaliYear={line.now} />
  },
})
