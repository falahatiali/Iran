import { createFileRoute, notFound } from '@tanstack/react-router'
import { WherePage } from '../../components/where/WherePage'
import { SITE_URL, seo } from '../../lib/seo'
import { codeTones, codeWon, whereDateLabel, whereDay, whereImagePath, wherePagePath } from '../../lib/where/model'

/** The puzzle of one day: what a shared result links to, and how earlier days are played. `?r=` is the sender's
 * squares (never the answer); the link preview is their card. One per day and result, so out of search. */
export const Route = createFileRoute('/where/$day')({
  validateSearch: (s: Record<string, unknown>): { r?: string } => (typeof s.r === 'string' && codeTones(s.r) ? { r: s.r } : {}),
  loaderDeps: ({ search }) => ({ r: search.r }),
  loader: ({ params, deps }) => {
    const day = whereDay(params.day)
    if (!day) throw notFound()
    return { iso: day.iso, n: day.n, label: whereDateLabel(day.ymd), r: deps.r }
  },
  head: ({ loaderData }) => (loaderData ? seo({
    title: `کجای ایران؟ معمای ${loaderData.label}`,
    description: loaderData.r
      ? (codeWon(loaderData.r) ? `دوستت این استان را در ${loaderData.r.length.toLocaleString('fa-IR')} حدس پیدا کرد. تو چند حدس می‌خواهی؟` : 'دوستت نتوانست این استان را پیدا کند. تو می‌توانی؟')
      : 'شکل یک استان ایران، بدون نام. پنج حدس داری.',
    path: wherePagePath(loaderData.iso), image: SITE_URL + whereImagePath(loaderData.iso, loaderData.r ?? '', 'wide'), noindex: true,
  }) : {}),
  component: function WhereDayRoute() {
    const { iso, r } = Route.useLoaderData()
    return <WherePage key={iso} day={iso} invited={r} />
  },
})
