import { createFileRoute, notFound } from '@tanstack/react-router'
import { ContemporariesYear } from '../../components/contemporaries/ContemporariesPages'
import { anchorYears, parseYearParam, validYear, yearParam } from '../../lib/contemporaries/contemporaries'
import { year as fmtYear } from '../../lib/format'
import { seo } from '../../lib/seo'
import { getIranThen } from '../../server/contemporaries'

/** 120–155 characters: the first of these that fits a search result whole. */
function yearDescription(label: string, names: string): string {
  const where = names ? `در تاریخ ایران، زیر ${names}،` : 'در تاریخ ایران'
  const tail = ['و آنچه همان روزگار در رم، چین، هند و اروپا می‌گذشت؛ ایران و جهان کنار هم، هر خبر با سالش.', 'و آنچه همان روزگار در رم، چین، هند و اروپا می‌گذشت؛ ایران و جهان کنار هم.', 'و آنچه همان روزگار در رم و چین می‌گذشت؛ ایران و جهان کنار هم.']
  const heads = [`سال ${label} ${where}`, `سال ${label} ${names ? `زیر ${names}` : 'در ایران'}`]
  for (const h of heads) for (const t of tail) { const d = `${h} ${t}`; if (d.length >= 120 && d.length <= 155) return d }
  return `سال ${label} در تاریخ ایران و آنچه همان روزگار در رم، چین، هند و اروپا می‌گذشت؛ ایران و جهان کنار هم؛ هر خبر با سال و منبعش آمده است.`
}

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
      description: yearDescription(label, names),
      path: `/contemporaries/${yearParam(y)}`,
      noindex: !anchorYears().includes(y),
    })
  },
  component: Page,
})

function Page() {
  return <ContemporariesYear data={Route.useLoaderData()} />
}
