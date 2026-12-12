import { createFileRoute, notFound } from '@tanstack/react-router'
import { LeafPage } from '../../components/today/LeafPage'
import { MONTHS } from '../../data/festivals/calendar'
import { fa } from '../../lib/format'
import { seo } from '../../lib/seo'
import { leafPath, parseKey } from '../../lib/today/day'
import { getLeaf } from '../../server/todayApi'

/** The leaf of one day of the year (Solar Hijri MM-DD). */
export const Route = createFileRoute('/today/$day')({
  loader: async ({ params }) => {
    if (!parseKey(params.day)) throw notFound()
    const leaf = await getLeaf({ data: { key: params.day } })
    if (!leaf) throw notFound()
    return leaf
  },
  head: ({ loaderData }) => {
    if (!loaderData) return {}
    const l = loaderData
    const day = `${fa(l.d)} ${MONTHS[l.m - 1]}`
    return seo({
      title: `برگ ${day}: ${l.lead.title}`,
      description: `${day} در تاریخ ایران: ${l.lead.title} (${l.lead.date}). ${l.lead.text ?? ''} برگ این روز از تاریخ ایران، با منبع؛ و زادروزها، رویدادها و درگذشت‌های همین روز.`,
      path: leafPath(l.key),
    })
  },
  component: function LeafDayPage() {
    return <LeafPage fixed={Route.useLoaderData()} />
  },
})
