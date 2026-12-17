import { createFileRoute, notFound } from '@tanstack/react-router'
import { YearShared } from '../../../components/yearReport/YearPage'
import { SITE_URL, seo } from '../../../lib/seo'
import { decodeYear, encodeYear, titleOf, yearHeadline, yearImagePath, yearName, yearPagePath } from '../../../lib/yearReport/model'

/** A year's report someone sent: the numbers are the address itself, with an optional name (?n=). One per reader,
 * so out of search and never prerendered; the link preview is the report's card. */
export const Route = createFileRoute('/year/r/$code')({
  validateSearch: (s: Record<string, unknown>): { n?: string } => { const n = yearName(s.n); return n ? { n } : {} },
  loaderDeps: ({ search }) => ({ n: search.n }),
  loader: ({ params, deps }) => {
    const numbers = decodeYear(params.code)
    if (!numbers) throw notFound()
    return { code: encodeYear(numbers), name: deps.n ?? null }
  },
  head: ({ loaderData }) => {
    const n = loaderData ? decodeYear(loaderData.code) : null
    if (!loaderData || !n) return {}
    return seo({
      title: `${yearHeadline(n, loaderData.name).replace(' من', '')} در تاریخ ایران`,
      description: `نشان امسال: «${titleOf(n).name}». یک سال با تاریخ ایران، به روایت عددها. کارنامهٔ خودت را هم ببین.`,
      path: yearPagePath(n, null), image: SITE_URL + yearImagePath(n, 'wide', loaderData.name), noindex: true,
    })
  },
  component: function YearSharedRoute() {
    const { code, name } = Route.useLoaderData()
    return <YearShared numbers={decodeYear(code)!} name={name} />
  },
})
