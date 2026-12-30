import { createFileRoute } from '@tanstack/react-router'
import { ReplayShelf } from '../../components/replay/ReplayShelf'
import { seo } from '../../lib/seo'

/** «نامه می‌رسد»: dated sources that reach the reader in instalments, at the gaps between their own dates. */
export const Route = createFileRoute('/replay/')({
  head: () => seo({
    title: 'نامه می‌رسد: سفرنامه و نوشته‌های تاریخی به همان فاصله‌های خودشان',
    description: 'هر بخش از یک متن تاریخی پس از همان فاصله‌ای می‌رسد که میان تاریخ‌های خودِ متن هست. از هر روز که بخواهی شروع کن و سفر را روز به روز بخوان.',
    path: '/replay',
  }),
  component: ReplayShelf,
})
