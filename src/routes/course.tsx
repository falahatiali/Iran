import { createFileRoute } from '@tanstack/react-router'
import { CoursePage } from '../components/play/PlayPages'
import { seo } from '../lib/seo'

export const Route = createFileRoute('/course')({
  head: () => seo({ title: 'هفت روز با ایران: دورهٔ کوتاه برای تازه‌وارد', description: 'یک دورهٔ هفت‌روزه برای کسی که تازه شروع می‌کند: هر روز سه صفحه و یک پرسش، از ایلام و هخامنشیان تا مشروطه. پیشرفتت در مرورگر می‌ماند.', path: '/course' }),
  component: CoursePage,
})
