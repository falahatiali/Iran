import { createFileRoute, notFound } from '@tanstack/react-router'
import { MinutePage } from '../../components/minute/MinutePage'
import { MINUTE_KEY, minuteImagePath, minutePath } from '../../lib/minute/model'
import { SITE_URL, seo } from '../../lib/seo'
import { getMinute } from '../../server/minuteApi'

/** The story of one day of the year (Solar Hijri MM-DD). The leaf of the day is the page for search engines
 * (/today/MM-DD); this one is the same day told in frames, so it is noindex and never prerendered. */
export const Route = createFileRoute('/minute/$key')({
  loader: async ({ params }) => {
    if (!MINUTE_KEY.test(params.key)) throw notFound()
    const got = await getMinute({ data: { key: params.key } })
    if (!got) throw notFound()
    return got
  },
  head: ({ loaderData }) => {
    if (!loaderData) return {}
    const { story, year } = loaderData
    const lead = story.frames.find((f) => f.kind === 'lead')
    return seo({
      title: `ایران در یک دقیقه، ${story.day}: ${lead?.title ?? ''}`,
      description: `${story.day} در تاریخ ایران، در چند قاب و کمتر از یک دقیقه. ${lead?.foot ?? ''}`.trim(),
      path: minutePath(story.key), image: SITE_URL + minuteImagePath(story.key, 1, 'wide', year), noindex: true,
    })
  },
  component: function MinuteDayPage() {
    return <MinutePage fixed={Route.useLoaderData()} />
  },
})
