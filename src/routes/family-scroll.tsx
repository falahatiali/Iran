import { createFileRoute } from '@tanstack/react-router'
import { FamilyPage } from '../components/family/FamilyPage'
import { seo } from '../lib/seo'

/** «طومار خاندان»: a private family tree drawn as a scroll beside the line of history (docs/family-scroll.md). */
export const Route = createFileRoute('/family-scroll')({
  head: () => seo({
    title: 'طومار خاندان: شجره‌نامهٔ خانواده‌ات کنار تاریخ ایران',
    description: 'خانواده‌ات را نسل به نسل روی یک طومار بنویس و کنار سال تولد هر کس ببین چه فرمانروایی بر ایران بود. همه‌چیز فقط در مرورگر خودت می‌ماند.',
    path: '/family-scroll',
  }),
  component: FamilyPage,
})
