import { createFileRoute, notFound } from '@tanstack/react-router'
import { ContemporariesYear } from '../../components/contemporaries/ContemporariesPages'
import { anchorYears, parseYearParam, validYear, yearParam } from '../../lib/contemporaries/contemporaries'
import { year as fmtYear } from '../../lib/format'
import { seo } from '../../lib/seo'
import { getIranThen } from '../../server/contemporaries'

export const Route = createFileRoute('/contemporaries/$year')({
  loader: ({ params }) => {
    const y = parseYearParam(params.year)
    if (!validYear(y)) throw notFound()
    return getIranThen({ data: y })
  },
  head: ({ loaderData: d }) => {
    if (!d) return {}
    const y = d.year
    const names = d.dynasties.map((x) => x.name).join(' و ')
    const label = fmtYear(y, { circa: false })
    return seo({
      title: `سال ${label}: ایران و جهان`,
      description: `سال ${label} در تاریخ ایران${names ? `، زیر ${names}` : ''}، و آنچه همان روزگار در رم، چین، هند و اروپا می‌گذشت؛ ایران و جهان کنار هم.`,
      path: `/contemporaries/${yearParam(y)}`,
      noindex: !anchorYears().includes(y),
    })
  },
  component: Page,
})

function Page() {
  return <ContemporariesYear data={Route.useLoaderData()} />
}
