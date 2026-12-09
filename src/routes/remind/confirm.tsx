import { createFileRoute } from '@tanstack/react-router'
import { ReminderLinkPage } from '../../components/retention/ReminderLinkPage'
import { seo } from '../../lib/seo'

export const Route = createFileRoute('/remind/confirm')({
  validateSearch: (s: Record<string, unknown>): { t?: string } => (typeof s.t === 'string' && s.t.length <= 600 ? { t: s.t } : {}),
  head: () => seo({ title: 'تأیید یادآوری', description: 'یادآوری‌های تاریخ ایران، بدون حساب کاربری.', path: '/remind/confirm', noindex: true }),
  component: function ReminderLink() {
    return <ReminderLinkPage action="confirm" token={Route.useSearch().t} />
  },
})
