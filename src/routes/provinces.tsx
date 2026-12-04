import { createFileRoute } from '@tanstack/react-router'
import { ProvincesIndex } from '../components/province/ProvincesIndex'
import { seo } from '../lib/seo'
import { listProvinces } from '../server/provincesApi'

export const Route = createFileRoute('/provinces')({
  loader: () => listProvinces(),
  staleTime: Infinity,
  head: () => seo({ title: 'ایران من: سی‌ویک استان', description: 'یک صفحه برای هر استان ایران: مرکز، جمعیت در سرشماری ۱۳۹۵، دگرگونی‌های نام و مرز، و پیوند به پرونده‌های سایت دربارهٔ شهرها و رویدادهای آن.', path: '/provinces' }),
  component: Page,
})

function Page() {
  return <ProvincesIndex list={Route.useLoaderData()} />
}
