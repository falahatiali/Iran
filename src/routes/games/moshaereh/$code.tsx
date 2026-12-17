import { createFileRoute } from '@tanstack/react-router'
import { seo } from '../../../lib/seo'
import { MoshaerehTable } from '../../../components/moshaereh/MoshaerehTable'

export const Route = createFileRoute('/games/moshaereh/$code')({
  head: () => seo({
    title: 'مشاعرهٔ زنده: میز بازی',
    description: 'میز یک بازی مشاعرهٔ زنده دو نفره.',
    path: '/games/moshaereh',
    noindex: true,
  }),
  component: function Page() { return <MoshaerehTable code={Route.useParams().code} /> },
})
