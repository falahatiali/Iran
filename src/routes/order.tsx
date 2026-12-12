import { createFileRoute } from '@tanstack/react-router'
import { OrderPage } from '../components/play/PlayPages'
import { seo } from '../lib/seo'

export const Route = createFileRoute('/order')({
  head: () => seo({ title: 'ردیف‌کن: بازی ترتیب رویدادهای تاریخ ایران', description: 'هر روز پنج رویداد مهم تاریخ ایران را به ترتیب زمان بچین و ببین چند تا درست گفتی. بازی روزانه و بازی تازه، با سال هر رویداد.', path: '/order' }),
  component: OrderPage,
})
