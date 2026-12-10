import { createFileRoute } from '@tanstack/react-router'
import { TodayPage } from '../components/retention/TodayPage'
import { seo } from '../lib/seo'

export const Route = createFileRoute('/today')({
  head: () => seo({
    title: 'امروز در تاریخ ایران',
    description: 'رویدادهای منبع‌دار همین روز سال در تاریخ ایران، هر کدام با تاریخ و منبعش؛ و اگر بخواهی، هر روز یکی از آن‌ها در ایمیل یا تلگرامت.',
    path: '/today',
  }),
  component: TodayPage,
})
