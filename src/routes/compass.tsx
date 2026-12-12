import { createFileRoute } from '@tanstack/react-router'
import { CompassPage } from '../components/compass/CompassPage'
import { seo } from '../lib/seo'

export const Route = createFileRoute('/compass')({
  head: () => seo({
    title: 'قطب‌نما: از کجای تاریخ ایران شروع کنم؟',
    description: 'چهار پرسش کوتاه دربارهٔ آنچه دوست داری بخوانی، و پنج صفحه از سایت که به ترتیب برایت چیده می‌شود. چیزی در جایی ثبت نمی‌شود و همه‌چیز در مرورگر می‌ماند.',
    path: '/compass',
  }),
  component: CompassPage,
})
