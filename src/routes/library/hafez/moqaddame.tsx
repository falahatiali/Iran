import { createFileRoute } from '@tanstack/react-router'
import { Shamseh } from '../../../components/library/Emblems'
import { libraryHead } from '../../../components/library/head'
import { PoemsPage } from '../../../components/library/hafez/PoemsPage'
import { MOQADDAME_PATH } from '../../../data/library/hafez/paths'
import { divan } from '../../../data/library/hafez/repository'
import { seo } from '../../../lib/seo'

export const Route = createFileRoute('/library/hafez/moqaddame')({
  loader: async () => ({ poems: await divan.moqaddame() }),
  head: () => {
    const s = seo({ title: 'مقدمهٔ جمع‌آورندهٔ دیوان حافظ، با معنی', description: 'مقدمه‌ای که در نسخه‌ها پیش از دیوان حافظ آمده و جمع‌آورندهٔ دیوان نوشته است، به روایت گنجور، با متن کامل، معنی بند به بند و خلاصه.', path: MOQADDAME_PATH, image: '/media/library/og-hafez.jpg' })
    return libraryHead(s)
  },
  component: function Page() {
    const { poems } = Route.useLoaderData()
    return (
      <PoemsPage
        poems={poems}
        title="مقدمهٔ جمع‌آورندهٔ دیوان"
        one="مقدمه"
        ganjoorCat="dibache"
        numbered={false}
        sub="نثری آمیخته با شعر که در نسخه‌ها پیش از غزل‌ها آمده است، به روایت گنجور، با معنی هر بند"
        emblem={<Shamseh caption="شمسه، خورشیدی که نسخه‌های مذهّب با آن آغاز می‌شوند." />}
      />
    )
  },
})
