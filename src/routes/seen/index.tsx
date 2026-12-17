import { createFileRoute } from '@tanstack/react-router'
import { SeenPage } from '../../components/seen/SeenPage'
import { encodeSeen } from '../../lib/seen/model'
import { seo } from '../../lib/seo'

/** the picture a link to the page itself shows: a sample map, not anyone's */
const SAMPLE = encodeSeen({ provinces: { tehran: 2, fars: 1, isfahan: 1, gilan: 1, mazandaran: 1, yazd: 1, 'razavi-khorasan': 1, kerman: 1, hormozgan: 1, khuzestan: 1, 'east-azerbaijan': 1, kurdistan: 1, hamadan: 1 }, heritage: [] })

/** «چند درصد ایران را دیده‌ای؟»: tick the provinces and World Heritage properties you have seen, get your own map. */
export const Route = createFileRoute('/seen/')({
  head: () => seo({
    title: 'چند درصد ایران را دیده‌ای؟ نقشهٔ سفرهای خودت را بساز',
    description: 'روی نقشه استان‌هایی را که رفته‌ای علامت بزن و ببین چند درصد ایران و چندتا از میراث‌های جهانی آن را دیده‌ای. نقشهٔ رنگی خودت را بساز و بفرست.',
    path: '/seen',
    image: `/card/seen/${SAMPLE}/wide`,
  }),
  component: SeenPage,
})
