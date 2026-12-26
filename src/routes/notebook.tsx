import { createFileRoute } from '@tanstack/react-router'
import { NotebookPage } from '../components/notebook/NotebookPage'
import { seo } from '../lib/seo'

export const Route = createFileRoute('/notebook')({
  head: () => seo({
    title: 'دفتر من: جمله‌هایی که خط کشیدی و مرورشان',
    description: 'جمله‌هایی را که در صفحه‌های سایت خط کشیده‌ای نگه دار و بعد از یک روز، یک هفته و یک ماه ببین هنوز یادت هست یا نه. بی‌حساب در همین مرورگر می‌ماند؛ با حساب، دفترت روی هر دستگاهی با توست.',
    path: '/notebook',
    noindex: true,
  }),
  component: NotebookPage,
})
