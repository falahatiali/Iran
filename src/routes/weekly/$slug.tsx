import { createFileRoute, notFound } from '@tanstack/react-router'
import { WeeklyPage } from '../../components/weekly/WeeklyPage'
import { seo } from '../../lib/seo'
import { WEEKLY_SLUG, weeklyPath } from '../../lib/weekly'
import { getWeeklyPiece } from '../../server/weeklyApi'

/** One piece. Answered at request time and the same for every visitor: the words are in the page only once the
 * piece is public; until then the page is kept out of search (a member's browser asks for the words itself). */
export const Route = createFileRoute('/weekly/$slug')({
  loader: async ({ params }) => {
    if (!WEEKLY_SLUG.test(params.slug)) throw notFound()
    const r = await getWeeklyPiece({ data: { slug: params.slug } })
    if (!r.ok) throw notFound()
    return { piece: r.piece, body: r.body }
  },
  head: ({ loaderData: d }) => (d ? seo({ title: d.piece.title, description: d.piece.lead, path: weeklyPath(d.piece.slug), noindex: !d.body }) : {}),
  component: function WeeklyPiece() { const d = Route.useLoaderData(); return <WeeklyPage key={d.piece.slug} data={d} /> },
})
