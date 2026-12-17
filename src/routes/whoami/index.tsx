import { createFileRoute } from '@tanstack/react-router'
import { WhoamiPage } from '../../components/whoami/WhoamiPage'
import { seo } from '../../lib/seo'

/** «تو کدام چهرهٔ تاریخی؟»: twelve questions and the figure of Iran's history nearest to the reader (docs/whoami.md). */
export const Route = createFileRoute('/whoami/')({
  head: () => seo({
    title: 'تو کدام چهرهٔ تاریخ ایرانی؟ آزمون ۱۲ پرسشی',
    description: 'دوازده پرسش کوتاه و پیدا کردن چهره‌ای از تاریخ ایران که به تو نزدیک‌تر است: از کوروش و شاه عباس تا خیام، سعدی و مریم میرزاخانی. با دلیل و منبع.',
    path: '/whoami',
    image: '/card/whoami/aAAAA/wide',
  }),
  component: WhoamiPage,
})
