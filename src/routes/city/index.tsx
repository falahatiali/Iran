import { createFileRoute } from '@tanstack/react-router'
import { CitiesIndex } from '../../components/city/CitiesIndex'
import { CITIES_PATH } from '../../data/cities'
import { seo } from '../../lib/seo'

export const Route = createFileRoute('/city/')({
  head: () => seo({
    title: 'زادگاه من: شهرت را لایه‌به‌لایه بکاو',
    description: 'هر شهر یک کاوش: از خیابان امروز تا کهن‌ترین لایهٔ خاک، هر یافته با منبعش، و پرسش‌هایی که هنوز بی‌پاسخ مانده‌اند. با کارت اشتراک برای استوری.',
    path: CITIES_PATH,
  }),
  component: CitiesIndex,
})
