import { createFileRoute } from '@tanstack/react-router'
import { ContributePage } from '../components/contributions/ContributePage'
import { seo } from '../lib/seo'
import { cleanPage } from '../lib/contributions/rules'

/** «پیشنهاد اصلاح»: for readers with an account. Not for search engines (it is a form). `?page=/dynasty/elam` fills the page. */
export const Route = createFileRoute('/contribute')({
  validateSearch: (s: Record<string, unknown>): { page?: string } => {
    const page = cleanPage(s.page)
    return page ? { page } : {}
  },
  head: () => seo({
    title: 'پیشنهاد اصلاح',
    description: 'خطایی در صفحه‌ها دیدی؟ پیشنهاد اصلاحت را با منبع بفرست. هر پیشنهاد پذیرفته‌شده به نشان بیهقی تو می‌افزاید.',
    path: '/contribute', noindex: true,
  }),
  component: function Contribute() {
    const { page } = Route.useSearch()
    return <ContributePage initialPage={page ?? ''} />
  },
})
