import { createFileRoute, notFound } from '@tanstack/react-router'
import { RastiEntryPage } from '../../components/rasti/RastiView'
import { descriptionOf, getEntry, verdictLabel } from '../../lib/rasti/model'
import { seo } from '../../lib/seo'

/** One checked sentence, with its evidence and its card. */
export const Route = createFileRoute('/rasti/$id')({
  loader: ({ params }) => { const entry = getEntry(params.id); if (!entry) throw notFound(); return { id: entry.id } },
  head: ({ params }) => {
    const e = getEntry(params.id)
    return seo({
      title: e ? `«${e.circulates[0].slice(0, 60)}»: ${verdictLabel(e)}` : 'راستش را بگو',
      description: e ? descriptionOf(e) : 'جمله‌های مشهور را وارسی کن.',
      path: `/rasti/${params.id}`,
    })
  },
  component: function RastiEntryRoute() { return <RastiEntryPage id={Route.useLoaderData().id} /> },
})
