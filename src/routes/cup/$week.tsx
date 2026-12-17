import { createFileRoute, notFound } from '@tanstack/react-router'
import { CupWeekPage } from '../../components/cup/CupPage'
import { CUP_PUB, cupDateLabel, cupImagePath, cupStart, cupWeekPath } from '../../lib/cup/model'
import { SITE_URL, seo } from '../../lib/seo'

/** The board of one Friday's cup. `?p=` is a player's public name: their row is marked and the link preview is
 * their card. One per week and player, so out of search and never prerendered. */
export const Route = createFileRoute('/cup/$week')({
  validateSearch: (s: Record<string, unknown>): { p?: string } => (typeof s.p === 'string' && CUP_PUB.test(s.p) ? { p: s.p } : {}),
  loaderDeps: ({ search }) => ({ p: search.p }),
  loader: ({ params, deps }) => {
    if (cupStart(params.week) == null) throw notFound()
    return { week: params.week, p: deps.p }
  },
  head: ({ loaderData }) => (loaderData ? seo({
    title: `جام جمعه، ${cupDateLabel(loaderData.week)}`,
    description: 'جدول جام جمعهٔ تاریخ ایران: ده پرسش، ده دقیقه، هر جمعه ساعت ۲۱ به وقت تهران. جمعهٔ بعد تو هم بیا.',
    path: cupWeekPath(loaderData.week), ...(loaderData.p ? { image: SITE_URL + cupImagePath(loaderData.week, loaderData.p, 'wide', 0) } : {}), noindex: true,
  }) : {}),
  component: function CupWeekRoute() {
    const { week, p } = Route.useLoaderData()
    return <CupWeekPage key={week} week={week} shown={p} />
  },
})
