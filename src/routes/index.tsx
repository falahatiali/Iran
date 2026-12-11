import { createFileRoute, redirect } from '@tanstack/react-router'
import { HomePage } from '../components/home/HomePage'
import { seo, websiteJsonLd } from '../lib/seo'
import { getHomeGateway } from '../server/homeApi'

/* The home page's only loader data is the gateway (server/homeApi): counts and samples that are the same for every
 * reader, so the HTML stays prerendered and cached at the edge. The full list of dynasties (and its ?q= filter) lives
 * on /explore; an old /?q= link is sent there. */
export const Route = createFileRoute('/')({
  // ?test=1 opens the test panel (lib: components/home/TestPanel); the router reads `1` as a number
  validateSearch: (search: Record<string, unknown>): { q?: string; test?: 1 } => ({
    ...(typeof search.q === 'string' && search.q.trim() ? { q: search.q.trim().slice(0, 80) } : {}),
    ...(String(search.test) === '1' ? { test: 1 as const } : {}),
  }),
  beforeLoad: ({ search }) => {
    if (search.q) throw redirect({ to: '/explore', search: { q: search.q }, statusCode: 301 })
  },
  loader: () => getHomeGateway(),
  staleTime: Infinity,
  head: () => ({
    ...seo({
      title: 'تاریخ ایران',
      description: 'پنج هزار سال تاریخ ایران، روزی پنج دقیقه: هر روز یک منزل، یک داستان و یک مُهر؛ با دودمان‌ها، فرمانروایان، رویدادها و منابع.',
    }),
    scripts: [websiteJsonLd()],
  }),
  component: Home,
})

function Home() {
  const { test } = Route.useSearch()
  const gateway = Route.useLoaderData()
  return <HomePage test={test === 1} gateway={gateway} />
}
