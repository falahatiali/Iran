import { createFileRoute } from '@tanstack/react-router'
import { PocketPage } from '../components/pocket/PocketPage'
import { seo } from '../lib/seo'
import { getOverview } from '../server/api'

export const Route = createFileRoute('/pocket')({
  loader: () => getOverview(),
  staleTime: Infinity,
  head: () => seo({
    title: 'ایران در جیب: نصب روی گوشی و خواندن بی‌اینترنت',
    description: 'تاریخ ایران را روی صفحهٔ گوشی نصب کنید و هر دودمان را برای خواندن بی‌اینترنت نگه دارید. همه‌چیز فقط در همین دستگاه می‌ماند و چیزی فرستاده نمی‌شود.',
    path: '/pocket',
  }),
  component: Page,
})

function Page() {
  return <PocketPage dynasties={Route.useLoaderData().dynasties} />
}
