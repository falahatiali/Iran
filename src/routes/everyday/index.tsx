import { createFileRoute } from '@tanstack/react-router'
import { EverydayIndex } from '../../components/everyday/EverydayPages'
import { seo } from '../../lib/seo'

export const Route = createFileRoute('/everyday/')({
  head: () => seo({
    title: 'روزگار مردم: زندگی روزمرهٔ مردم ایران در هر دوره',
    description: 'مردم عادی در هر دوره از تاریخ ایران چه می‌خوردند، چه مزد می‌گرفتند، چه مالیاتی می‌دادند و به چه قانونی تکیه داشتند؛ از هخامنشیان تا پهلوی، با منبع.',
    path: '/everyday',
  }),
  component: EverydayIndex,
})
