import { createFileRoute } from '@tanstack/react-router'
import { seo } from '../../../lib/seo'
import { MorrisTable } from '../../../components/morris/MorrisTable'

export const Route = createFileRoute('/games/dooz/$code')({
  head: () => seo({
    title: 'دوز دوازده‌سنگه: میز بازی',
    description: 'میز یک بازی دوز دوازده‌سنگه دو نفره.',
    path: '/games/dooz',
    noindex: true,
  }),
  component: function Page() { return <MorrisTable code={Route.useParams().code} /> },
})
