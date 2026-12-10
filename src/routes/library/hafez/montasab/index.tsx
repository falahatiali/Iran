import { createFileRoute } from '@tanstack/react-router'
import { libraryHead } from '../../../../components/library/head'
import { MontasabPage } from '../../../../components/library/hafez/MontasabPage'
import { MONTASAB_PATH } from '../../../../data/library/hafez/paths'
import { divan } from '../../../../data/library/hafez/repository'
import { seo } from '../../../../lib/seo'

export const Route = createFileRoute('/library/hafez/montasab/')({
  loader: async () => ({ poems: await divan.montasabIndex() }),
  head: () => {
    const s = seo({ title: 'اشعار منتسب به حافظ، با معنی', description: '۱۱۹ شعر که گنجور منسوب به حافظ گرد آورده و در تصحیح قزوینی و غنی نیامده‌اند، هر کدام با متن کامل و معنی بیت به بیت در صفحهٔ خود.', path: MONTASAB_PATH, image: '/media/library/og-hafez.jpg' })
    return libraryHead(s)
  },
  component: function Page() {
    return <MontasabPage poems={Route.useLoaderData().poems} />
  },
})
