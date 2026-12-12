import { createFileRoute } from '@tanstack/react-router'
import { VersusIndexPage } from '../../components/versus/VersusPage'
import { seo } from '../../lib/seo'
import { getVersusIndex } from '../../server/versus'

export const Route = createFileRoute('/versus/')({
  loader: () => getVersusIndex(),
  staleTime: Infinity,
  head: () => seo({
    title: 'رویاروی: دو فرمانروا، کنار هم',
    description: 'دو فرمانروای تاریخ ایران را برگزین و سال‌ها، دودمان و نگاه سایت به هر کدام را ردیف‌به‌ردیف کنار هم ببین؛ از کوروش و داریوش تا رضاشاه و محمدرضاشاه.',
    path: '/versus',
  }),
  component: Page,
})

function Page() {
  return <VersusIndexPage data={Route.useLoaderData()} />
}
