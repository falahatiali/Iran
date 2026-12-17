import { createFileRoute } from '@tanstack/react-router'
import { CupPage } from '../../components/cup/CupPage'
import { seo } from '../../lib/seo'

/** «جام جمعه»: the next or the open cup (docs/cup.md). */
export const Route = createFileRoute('/cup/')({
  head: () => seo({
    title: 'جام جمعه: مسابقهٔ زندهٔ تاریخ ایران، هر جمعه ساعت ۲۱',
    description: 'هر جمعه ساعت ۲۱ به وقت تهران، ده پرسش از تاریخ ایران برای همه و هم‌زمان. درها ده دقیقه باز است و سه نفر اول مدال می‌گیرند. حساب کاربری لازم نیست.',
    path: '/cup',
  }),
  component: () => <CupPage />,
})
