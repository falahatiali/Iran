import { createFileRoute } from '@tanstack/react-router'
import { RecordsPage } from '../components/play/PlayPages'
import { seo } from '../lib/seo'

export const Route = createFileRoute('/records')({
  head: () => seo({ title: 'رکوردهای تاریخ ایران: درازترین پادشاهی‌ها و بلندعمرترین دودمان‌ها', description: 'درازترین پادشاهی‌ها، بلندعمرترین دودمان‌ها، بیشترین فرمانروا در یک دودمان و پرحادثه‌ترین سده‌ها، همه از داده‌های خود سایت با پیوند به صفحه‌ها.', path: '/records' }),
  component: RecordsPage,
})
