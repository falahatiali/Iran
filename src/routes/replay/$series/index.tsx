import { createFileRoute, notFound } from '@tanstack/react-router'
import { ReplayJourney } from '../../../components/replay/ReplayJourney'
import { getSeries } from '../../../data/replay'
import { seo } from '../../../lib/seo'

/** One series, for the reader's own journey. What is open depends on the reader's day, so it is worked out in the browser. */
export const Route = createFileRoute('/replay/$series/')({
  loader: ({ params }) => { if (!getSeries(params.series)) throw notFound(); return null },
  head: ({ params }) => {
    const s = getSeries(params.series)
    return s ? seo({ title: `${s.title} | نامه می‌رسد`, description: 'ناصرخسرو در سفرنامه‌اش روز و ماه و سال را می‌نویسد. سفر را با او برو: هر بخش پس از همان فاصلهٔ خود متن می‌رسد و بخش فردا را امروز نمی‌شود خواند.', path: `/replay/${s.id}` }) : {}
  },
  component: function JourneyRoute() {
    const { series } = Route.useParams()
    return <ReplayJourney series={getSeries(series)!} />
  },
})
