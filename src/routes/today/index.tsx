import { createFileRoute } from '@tanstack/react-router'
import { LeafPage } from '../../components/today/LeafPage'
import { seo } from '../../lib/seo'

export const Route = createFileRoute('/today/')({
  head: () => seo({
    title: 'برگ امروز: امروز در تاریخ ایران',
    description: 'هر روز یک برگ از تاریخ ایران: یک رویداد یا یک چهره از همین روز سال، با تاریخ و منبعش، و زادروزها، رویدادها و درگذشت‌های همان روز.',
    path: '/today',
  }),
  component: () => <LeafPage />,
})
