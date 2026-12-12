import { createFileRoute } from '@tanstack/react-router'
import { AtlasPage } from '../components/atlas/AtlasPage'
import { seo } from '../lib/seo'
import { getAtlas } from '../server/atlas'

export const Route = createFileRoute('/atlas')({
  loader: () => getAtlas(),
  staleTime: Infinity,
  head: () => seo({
    title: 'اطلس زمان: ایران در هر سال، و شهر تو',
    description: 'لغزنده را روی هر سال از تاریخ ایران ببر و ببین کدام دودمان‌ها بر پا بودند و فرمانروایانشان که بودند. شهرت را بگذار و ببین آن سال زیر کدام دودمان بود.',
    path: '/atlas',
  }),
  component: Page,
})

function Page() {
  return <AtlasPage dynasties={Route.useLoaderData().dynasties} />
}
