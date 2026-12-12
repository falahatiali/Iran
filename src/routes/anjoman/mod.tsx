import { createFileRoute } from '@tanstack/react-router'
import { ModPage } from '../../components/agora/ModPage'
import { seo } from '../../lib/seo'

export const Route = createFileRoute('/anjoman/mod')({
  head: () => seo({ title: 'صف بررسی انجمن', description: 'پست‌های گزارش‌شده، برای مدیر.', path: '/anjoman/mod', noindex: true }),
  component: ModPage,
})
