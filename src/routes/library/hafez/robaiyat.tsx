import { createFileRoute } from '@tanstack/react-router'
import { libraryHead } from '../../../components/library/head'
import { PoemsPage } from '../../../components/library/hafez/PoemsPage'
import { fa } from '../../../components/library/hafez/num'
import { ROBAIYAT_PATH } from '../../../data/library/hafez/paths'
import { divan } from '../../../data/library/hafez/repository'
import { seo } from '../../../lib/seo'

export const Route = createFileRoute('/library/hafez/robaiyat')({
  loader: async () => ({ poems: await divan.robaiyat() }),
  head: () => {
    const s = seo({ title: 'رباعیات حافظ با معنی', description: '۴۲ رباعی منسوب به حافظ به روایت گنجور، هر کدام با متن کامل، معنی بیت به بیت و خلاصه؛ همهٔ رباعی‌ها در یک صفحه کنار هم آمده‌اند.', path: ROBAIYAT_PATH, image: '/media/library/og-hafez.jpg' })
    return libraryHead(s)
  },
  component: function Page() {
    const { poems } = Route.useLoaderData()
    return <PoemsPage poems={poems} title="رباعیات حافظ" one="رباعی" ganjoorCat="robaee2" sub={`${fa(poems.length)} رباعی به روایت گنجور، با معنی هر بیت`} />
  },
})
