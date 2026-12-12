import { createFileRoute } from '@tanstack/react-router'
import { VersusResult } from '../../../components/versus/VersusPage'
import { seo } from '../../../lib/seo'
import { getVersus } from '../../../server/versus'

export const Route = createFileRoute('/versus/$a/$b')({
  loader: ({ params }) => getVersus({ data: { a: params.a, b: params.b } }),
  head: ({ loaderData: d, params }) => {
    if (!d) return {}
    const [x, y] = [d.a, d.b]
    return seo({
      title: `${x.name} و ${y.name}: رویاروی`,
      description: `${x.name} (${x.dynastyName}) و ${y.name} (${y.dynastyName}) کنار هم: سال‌های فرمانروایی، مدت، دودمان، و آنچه تاریخ ایران دربارهٔ هر کدام می‌گوید.`,
      path: `/versus/${x.id}/${y.id}`,
      noindex: !d.curated || params.a !== x.id,
    })
  },
  component: Page,
})

function Page() {
  return <VersusResult data={Route.useLoaderData()} />
}
