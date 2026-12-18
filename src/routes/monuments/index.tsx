import { createFileRoute } from '@tanstack/react-router'
import { MonumentsLanding } from '../../components/monuments/MonumentsLanding'
import { seo } from '../../lib/seo'
import { breadcrumbList, ldScript } from '../../lib/structuredData'

export const Route = createFileRoute('/monuments/')({
  head: () => ({
    ...seo({
      title: 'بناهای ماندگار تاریخ ایران در سه‌بعدی',
      description:
        'تماشای سه‌بعدی و تعاملی هشت بنای برجستهٔ تاریخ ایران از طاق کسری و تخت‌جمشید تا چغازنبیل، گنبد قابوس، نقش جهان و برج آزادی در دو حالت امروز و بازسازی‌شده.',
      path: '/monuments',
    }),
    scripts: [
      ldScript([
        breadcrumbList([
          { name: 'خانه', path: '/' },
          { name: 'بناهای سه‌بعدی ایران', path: '/monuments' },
        ]),
      ]),
    ],
  }),
  component: MonumentsLanding,
})
