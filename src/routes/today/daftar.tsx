import { createFileRoute } from '@tanstack/react-router'
import { BookPage } from '../../components/today/BookPage'
import { seo } from '../../lib/seo'
import { BOOK_PATH } from '../../lib/today/day'

/** The reader's own book of leaves: personal, so not for search engines. */
export const Route = createFileRoute('/today/daftar')({
  head: () => seo({
    title: 'دفتر برگ‌های من',
    description: 'برگ‌هایی که از تاریخ ایران خوانده‌ای، روز به روز و ماه به ماه، در همین مرورگر.',
    path: BOOK_PATH,
    noindex: true,
  }),
  component: BookPage,
})
