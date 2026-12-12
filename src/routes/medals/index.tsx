import { createFileRoute } from '@tanstack/react-router'
import { MedalsPage } from '../../components/medals/MedalsPage'
import { seo } from '../../lib/seo'
import { getMedalShelves } from '../../server/medalsApi'
import { getPassportCatalog } from '../../server/passportApi'

/** «نشان‌های دودمانی»: every medal in time order. The catalog and shelves are prerendered; the reader's part fills in after mount. */
export const Route = createFileRoute('/medals/')({
  loader: async () => {
    const [catalog, shelves] = await Promise.all([getPassportCatalog(), getMedalShelves()])
    return { catalog, shelves }
  },
  staleTime: Infinity,
  head: () => seo({
    title: 'نشان‌های دودمانی ایران',
    description: 'چهل‌وهفت نشان، برای هر دودمان یکی، هر کدام از اثری واقعی همان دودمان. دودمانی را بخوان و نشان مفرغ، سیم و زرش را بگیر؛ ثبت‌نام رایگان است.',
    path: '/medals',
  }),
  component: function Medals() {
    const { catalog, shelves } = Route.useLoaderData()
    return <MedalsPage catalog={catalog} shelves={shelves} />
  },
})
