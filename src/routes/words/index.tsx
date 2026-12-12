import { createFileRoute } from '@tanstack/react-router'
import { WordsIndex } from '../../components/words/WordsPages'
import { seo } from '../../lib/seo'

export const Route = createFileRoute('/words/')({
  head: () => seo({
    title: 'واژه‌نامهٔ تاریخ: ساتراپ، اتابک، تیول، وقف و دیگر واژه‌ها',
    description: 'واژه‌های دشوار تاریخ ایران، هر کدام در یک جملهٔ ساده: ساتراپ، اتابک، تیول، وقف، کاروانسرا و دیگران، با پیوند به صفحه‌هایی که آن‌ها را به کار برده‌اند.',
    path: '/words',
  }),
  component: WordsIndex,
})
