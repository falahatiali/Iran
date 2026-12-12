import { createFileRoute } from '@tanstack/react-router'
import { ContemporariesIndex } from '../../components/contemporaries/ContemporariesPages'
import { seo } from '../../lib/seo'

export const Route = createFileRoute('/contemporaries/')({
  head: () => seo({
    title: 'هم‌روزگاران: ایران و جهان در یک سال',
    description: 'سالی را بنویس و ببین ایران را آن سال چه کسی در دست داشت و در همان روزگار در رم، چین، هند و اروپا چه می‌گذشت؛ از ماراتن و کوروش تا جنگ جهانی.',
    path: '/contemporaries',
  }),
  component: ContemporariesIndex,
})
