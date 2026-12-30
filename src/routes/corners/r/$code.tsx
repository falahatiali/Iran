import { createFileRoute, notFound } from '@tanstack/react-router'
import { CornersResult } from '../../../components/corners/CornersResult'
import { cornersImagePath, cornersPagePath, cornersText, HEADING, summarize } from '../../../lib/corners/model'
import { seo, SITE_URL } from '../../../lib/seo'
import { getCorners } from '../../../server/cornersApi'

/** The page behind a shared set of four corners: its link preview is the card. One per code, so out of search and
 * never prerendered. A code the site did not make is the usual not-found. */
export const Route = createFileRoute('/corners/r/$code')({
  loader: async ({ params }) => {
    const corners = await getCorners({ data: { code: params.code } })
    if (!corners?.length) throw notFound()
    return { code: params.code, corners }
  },
  head: ({ loaderData }) => {
    if (!loaderData) return {}
    const { code, corners } = loaderData
    return seo({
      title: `${HEADING}: ${corners.map((c) => c.town.name).join('، ')}`,
      description: `${cornersText(corners, summarize(corners.map((c) => c.town)))} نقشهٔ خودت را بساز و ببین چهار رشته کجا به هم می‌رسند.`,
      path: cornersPagePath(code), image: SITE_URL + cornersImagePath(code, 'wide'), noindex: true,
    })
  },
  component: function CornersResultRoute() {
    const { code, corners } = Route.useLoaderData()
    return <CornersResult code={code} corners={corners} />
  },
})
