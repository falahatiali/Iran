import { createFileRoute } from '@tanstack/react-router'
import { seo } from '../../../lib/seo'
import { NardLanding } from '../../../components/nard/NardLanding'

export const Route = createFileRoute('/games/nard/')({
  head: () => seo({
    title: 'تخته‌نرد آنلاین: بازیِ بزرگمهر با دوست یا رایانه',
    description: 'داستان نرد و بازیِ آن به‌صورت آنلاین: لینک را برای دوستت بفرست، با حریفی تصادفی یا با رایانه بازی کن و در جدول امتیاز بالا برو.',
    path: '/games/nard',
  }),
  component: NardLanding,
})
