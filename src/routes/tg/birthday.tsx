import { createFileRoute } from '@tanstack/react-router'
import { TgBirthday } from '../../components/tg/TgBirthday'

export const Route = createFileRoute('/tg/birthday')({
  validateSearch: (s: Record<string, unknown>): { d?: string } => (typeof s.d === 'string' && /^\d{2}-\d{2}$/.test(s.d) ? { d: s.d } : {}),
  head: () => ({ meta: [{ title: 'تولد تو در تاریخ ایران، در تلگرام' }, { name: 'robots', content: 'noindex, follow' }, { name: 'description', content: 'در روز تولدت در تاریخ ایران چه گذشته؟ در تلگرام.' }] }),
  component: function Birthday() { return <TgBirthday requested={Route.useSearch().d} /> },
})
