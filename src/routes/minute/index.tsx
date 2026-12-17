import { createFileRoute } from '@tanstack/react-router'
import { MinutePage } from '../../components/minute/MinutePage'
import { seo } from '../../lib/seo'

/** «ایران در یک دقیقه»: the reader's own day as a story (docs/minute.md). */
export const Route = createFileRoute('/minute/')({
  head: () => seo({
    title: 'ایران در یک دقیقه: استوری هر روز از تاریخ ایران',
    description: 'هر روز برگ همان روز از تاریخ ایران در چند قاب عمودی و کمتر از یک دقیقه. با یک دکمه عکس هر قاب یا ویدیوی کل استوری را بردار و بفرست.',
    path: '/minute',
  }),
  component: () => <MinutePage />,
})
