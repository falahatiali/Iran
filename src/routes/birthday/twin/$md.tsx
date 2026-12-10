import { createFileRoute, notFound } from '@tanstack/react-router'
import { TwinPage } from '../../../components/retention/TwinPage'
import { dayLabel } from '../../../lib/retention/dayLabel'
import { parseKey } from '../../../lib/birthday/date'
import { twinCard, twinPath } from '../../../lib/retention/twin'
import { seo } from '../../../lib/seo'
import { getTwins } from '../../../server/retentionApi'

/** «هم‌زادروز تو»: the notable Iranians born on one Solar Hijri day (MM-DD). */
export const Route = createFileRoute('/birthday/twin/$md')({
  loader: async ({ params }) => {
    if (!parseKey(params.md)) throw notFound()
    const data = await getTwins({ data: { key: params.md } })
    if (!data) throw notFound()
    return data
  },
  head: ({ loaderData, params }) => {
    if (!loaderData) return {}
    const first = loaderData.twins.find((t) => t.match !== 'near')
    return seo({
      title: `هم‌زادروزهای ${dayLabel(params.md)} در تاریخ ایران`,
      description: `چه کسانی ${dayLabel(params.md)} به دنیا آمده‌اند؟${first ? ` ${first.name}، ${first.role}` : ''}؛ چهره‌های سرشناس ایرانی با منبع تاریخ تولدشان.`,
      path: twinPath(params.md),
      image: twinCard(loaderData),
      noindex: !loaderData.twins.some((t) => t.match === 'jalali'),
    })
  },
  component: function TwinDay() {
    return <TwinPage data={Route.useLoaderData()} />
  },
})
