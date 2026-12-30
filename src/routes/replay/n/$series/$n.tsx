import { createFileRoute, notFound } from '@tanstack/react-router'
import { ReplayShared } from '../../../../components/replay/ReplayShared'
import { getSeries } from '../../../../data/replay'
import { instalmentPath, parseFrom } from '../../../../lib/replay/links'
import { seo } from '../../../../lib/seo'

/** One instalment someone sent. Out of search and never prerendered; the preview says nothing of the text. */
export const Route = createFileRoute('/replay/n/$series/$n')({
  validateSearch: parseFrom,
  loader: ({ params }) => {
    const s = getSeries(params.series)
    if (!s || !s.instalments.some((i) => i.id === params.n)) throw notFound()
    return null
  },
  head: ({ params }) => seo({
    title: 'بخشی از سفر برایت فرستاده‌اند | نامه می‌رسد',
    description: 'کسی بخشی از سفرنامه را برایت فرستاده است. هر بخش در روز خودش باز می‌شود؛ از امروز شروع کن تا به آن برسی و سفر را ادامه بدهی.',
    path: instalmentPath(params.series, params.n), noindex: true,
  }),
  component: function SharedRoute() {
    const { series, n } = Route.useParams()
    const { from } = Route.useSearch()
    const s = getSeries(series)!
    return <ReplayShared series={s} index={s.instalments.findIndex((i) => i.id === n)} from={from} />
  },
})
