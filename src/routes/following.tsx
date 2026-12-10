import { createFileRoute } from '@tanstack/react-router'
import { FollowingPage } from '../components/following/FollowingPage'
import { seo } from '../lib/seo'

export const Route = createFileRoute('/following')({
  // the list is each reader's own (read in the browser), so the page itself is not for search engines
  head: () => seo({
    title: 'دنبال‌شده‌ها: سالگردهای آنچه دنبال می‌کنید',
    description: 'سالگردهای فرمانروایان، دودمان‌ها، رویدادها، مکان‌ها و استان‌هایی که دنبال می‌کنید، از داده‌های منبع‌دار سایت؛ با افزودن به تقویم.',
    path: '/following',
    noindex: true,
  }),
  component: FollowingPage,
})
