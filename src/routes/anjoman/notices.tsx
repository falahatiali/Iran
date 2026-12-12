import { createFileRoute } from '@tanstack/react-router'
import { NoticesPage } from '../../components/agora/NoticesPage'
import { seo } from '../../lib/seo'

export const Route = createFileRoute('/anjoman/notices')({
  head: () => seo({ title: 'اعلان‌های انجمن', description: 'پاسخ‌ها و پسندهایی که پست‌هایت گرفته‌اند.', path: '/anjoman/notices', noindex: true }),
  component: NoticesPage,
})
