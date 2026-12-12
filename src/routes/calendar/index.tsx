import { createFileRoute } from '@tanstack/react-router'
import { AlmanacPage } from '../../components/almanac/AlmanacPage'
import { seo } from '../../lib/seo'
import '../../components/home/home.css'

export const Route = createFileRoute('/calendar/')({
  head: () => seo({
    title: 'تقویم و ساعت ایران، تاریخ امروز و مناسبت‌ها',
    description: 'تاریخ امروز به تقویم خورشیدی، میلادی و قمری، مناسبت‌ها و تعطیلات رسمی، جشن‌های ایرانی، تبدیل تاریخ و ساعت زندهٔ شهرهای جهان.',
    path: '/calendar',
  }),
  component: AlmanacPage,
})
