import { createFileRoute, notFound } from '@tanstack/react-router'
import { TwinPage } from '../../../components/retention/TwinPage'
import { dayLabel } from '../../../lib/retention/dayLabel'
import { parseKey } from '../../../lib/birthday/date'
import { twinCard, twinPath } from '../../../lib/retention/twin'
import { fa } from '../../../lib/format'
import { composeDescription, firstFitting, listFitting } from '../../../lib/metaDescription'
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
    const born = loaderData.twins.filter((t) => t.match !== 'near')
    return seo({
      title: `هم‌زادروزهای ${dayLabel(params.md)} در تاریخ ایران`,
      description: composeDescription(
        `چه کسانی ${dayLabel(params.md)} به دنیا آمده‌اند؟`,
        firstFitting(
          born[0] && (born.length > 1
            ? `${born[0].name}، ${born[0].role}، و ${fa(born.length - 1)} چهرهٔ دیگر در این روز زاده شده‌اند`
            : `${born[0].name}، ${born[0].role}، در این روز زاده شده است`),
          born[0] && `${born[0].name} در این روز زاده شده است`,
        ),
        'چهره‌های سرشناس ایرانی با منبع تاریخ تولدشان.',
        born.length > 1 && { fill: listFitting('از جمله: ', born.slice(1).map((t) => t.name)) },
        born[0] && born[0].born.y > 0 && { fill: `${born[0].name} در سال ${fa(born[0].born.y)} میلادی زاده شد.` },
      ),
      path: twinPath(params.md),
      image: twinCard(loaderData),
      noindex: !loaderData.twins.some((t) => t.match === 'jalali'),
    })
  },
  component: function TwinDay() {
    return <TwinPage data={Route.useLoaderData()} />
  },
})
