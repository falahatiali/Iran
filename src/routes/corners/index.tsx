import { createFileRoute } from '@tanstack/react-router'
import { CornersPage } from '../../components/corners/CornersPage'
import { encodeCorners, parseEdit, SAMPLE } from '../../lib/corners/model'
import { seo } from '../../lib/seo'

/** «چهار گوشهٔ من»: pick the home towns of your four grandparents, get a map where four threads meet in one knot. */
export const Route = createFileRoute('/corners/')({
  validateSearch: parseEdit,
  head: () => seo({
    title: 'چهار گوشهٔ من: زادگاه پدربزرگ‌ها و مادربزرگ‌هایت روی نقشهٔ ایران',
    description: 'زادگاه چهار پدربزرگ و مادربزرگت را بنویس تا چهار رشته روی نقشهٔ ایران به یک گره برسند، با چند نکته دربارهٔ هر شهر و کارتی برای فرستادن.',
    path: '/corners',
    image: `/card/corners/${encodeCorners(SAMPLE)}/wide`,
  }),
  component: function CornersRoute() {
    const { c } = Route.useSearch()
    return <CornersPage edit={c} />
  },
})
