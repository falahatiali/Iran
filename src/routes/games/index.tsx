import { createFileRoute } from '@tanstack/react-router'
import { seo } from '../../lib/seo'
import { GamesHub } from '../../components/games/GamesHub'

export const Route = createFileRoute('/games/')({
  head: () => seo({
    title: 'بازی‌های باستان: تخته‌نرد، مشاعرهٔ زنده، دوز دوازده‌سنگه و گنج‌نامه',
    description: 'همهٔ بازی‌های سایت یک‌جا: تخته‌نردِ آنلاین با دوست، گنج‌نامهٔ هفت خان، چیستان و آزمونکِ روزانه، ردیف‌کن و نقشه‌بازی. همه رایگان‌اند.',
    path: '/games',
  }),
  component: GamesHub,
})
