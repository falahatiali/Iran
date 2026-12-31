import { createFileRoute } from '@tanstack/react-router'
import { HousePage } from '../components/house/HousePage'
import { seo } from '../lib/seo'

/** «خانه و حریم»: walks through a simplified rich courtyard house (docs/house.md). */
export const Route = createFileRoute('/house')({
  head: () => seo({
    title: 'خانه و حریم: چهار نفر در خانهٔ اعیانی حیاط‌دار',
    description: 'صاحب‌خانه، مهمان مرد، غریبه و مهمان زن را از در خانهٔ اعیانی بگذران و ببین هر کدام تا کجا می‌رفت؛ هر گام با منبعش از ایرانیکا.',
    path: '/house',
  }),
  component: HousePage,
})
