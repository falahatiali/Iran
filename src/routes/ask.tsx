import { createFileRoute } from '@tanstack/react-router'
import { AskPage } from '../components/narrator/AskPage'
import { seo } from '../lib/seo'

export const Route = createFileRoute('/ask')({
  head: () => seo({
    title: 'از راوی بپرس: پاسخ از متن‌های خود سایت',
    description: 'پرسشت را دربارهٔ تاریخ ایران بنویس. راوی در متن‌های منبع‌دار فرمانروایان و دودمان‌های سایت می‌گردد و همان بند را، واژه به واژه و با پیوند به صفحه‌اش، نشانت می‌دهد.',
    path: '/ask',
    noindex: true,
  }),
  component: AskPage,
})
