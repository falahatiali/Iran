import { createFileRoute } from '@tanstack/react-router'
import { TgChistan } from '../../components/tg/TgChistan'

export const Route = createFileRoute('/tg/chistan')({
  validateSearch: (s: Record<string, unknown>): { d?: string } => (typeof s.d === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s.d) ? { d: s.d } : {}),
  head: () => ({ meta: [{ title: 'چیستان تاریخ در تلگرام' }, { name: 'robots', content: 'noindex, follow' }, { name: 'description', content: 'چیستان روزانهٔ تاریخ ایران، در تلگرام.' }] }),
  component: function Chistan() { return <TgChistan requested={Route.useSearch().d} /> },
})
