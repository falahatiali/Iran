import { createFileRoute } from '@tanstack/react-router'
import { WomenIndex } from '../../components/women/WomenPages'
import { seo } from '../../lib/seo'

export const Route = createFileRoute('/women/')({
  head: () => seo({
    title: 'بانوان ایران‌زمین: زنان نام‌دار تاریخ ایران',
    description: 'از آتوسا و پوراندخت تا پروین اعتصامی و فرخ‌رو پارسا: بانوانی که در تاریخ ایران نامشان ماند، هر کدام فقط با آنچه منبعش می‌گوید، ساده و کوتاه.',
    path: '/women',
  }),
  component: WomenIndex,
})
