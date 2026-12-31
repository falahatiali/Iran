import { createFileRoute } from '@tanstack/react-router'
import { SafarnamehContents, type Titles } from '../../../components/safarnameh/BookPages'
import { seo } from '../../../lib/seo'

/** «سفرنامهٔ ناصرخسرو»: the whole book with a map that draws the route as it is read (docs/safarnameh-book.md). */
export const Route = createFileRoute('/library/safarnameh/')({
  loader: async (): Promise<Titles> => {
    const t = (await import('../../../data/safarnameh/text')).SAFARNAMEH_TEXT
    return Object.fromEntries(Object.entries(t).map(([n, v]) => [n, v.title]))
  },
  head: () => seo({
    title: 'سفرنامهٔ ناصرخسرو، کتاب مصور با نقشهٔ راه',
    description: 'همهٔ سفرنامهٔ ناصرخسرو را بخوان و ببین راهش از مرو تا مصر و مکه و بازگشت چگونه روی نقشه کشیده می‌شود؛ هر جا فقط همان‌جا که متن نامش را می‌برد.',
    path: '/library/safarnameh',
  }),
  component: ContentsRoute,
})

function ContentsRoute() { return <SafarnamehContents titles={Route.useLoaderData()} /> }
