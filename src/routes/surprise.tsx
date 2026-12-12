import { createFileRoute } from '@tanstack/react-router'
import { SurprisePage } from '../components/play/PlayPages'
import { seo } from '../lib/seo'

export const Route = createFileRoute('/surprise')({
  head: () => seo({ title: 'شگفتی: یک چیز تازه از تاریخ ایران', description: 'یک دکمه که از میان صدها صفحهٔ سایت یکی را تصادفی برایت برمی‌دارد: یک افسانه، یک دانشمند، یک سنگ‌نبشته یا یک بانوی تاریخ.', path: '/surprise' }),
  component: SurprisePage,
})
