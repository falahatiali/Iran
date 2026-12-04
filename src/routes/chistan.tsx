import { createFileRoute } from '@tanstack/react-router'
import { ChistanPage } from '../components/chistan/ChistanPage'
import { seo } from '../lib/seo'

export const Route = createFileRoute('/chistan')({
  validateSearch: (s: Record<string, unknown>): { d?: string } => (typeof s.d === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s.d) ? { d: s.d } : {}),
  head: ({ match }) => seo({
    title: 'چیستان تاریخ: بازی روزانه',
    description: 'هر روز یک فرمانروای ایران پنهان است. با سرنخ‌های مستند و شش حدس، او را پیدا کنید و نتیجه را با دوستانتان هم‌رسانی کنید.',
    path: '/chistan',
    noindex: Boolean(match.search.d),
  }),
  component: Chistan,
})

function Chistan() {
  const { d } = Route.useSearch()
  return <ChistanPage requested={d} />
}
