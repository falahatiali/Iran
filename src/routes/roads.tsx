import { createFileRoute } from '@tanstack/react-router'
import { RoadsPage } from '../components/roads/RoadsPage'
import { seo } from '../lib/seo'

export const Route = createFileRoute('/roads')({
  head: () => seo({
    title: 'راه‌ها: راه شاهی، راه خراسان و راه ابریشم',
    description: 'سه راه بزرگ که از ایران گذشتند، روی نقشه: راه شاهی هخامنشی با ۱۱۱ ایستگاه، راه بزرگ خراسان و راه ابریشم، با منبع و پیوند به کاروانسراها و بازارها.',
    path: '/roads',
  }),
  component: RoadsPage,
})
