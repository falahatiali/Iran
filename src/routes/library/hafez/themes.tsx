import { createFileRoute } from '@tanstack/react-router'
import { libraryHead } from '../../../components/library/head'
import { ThemesPage } from '../../../components/library/hafez/ThemesPage'
import { THEMES_PATH } from '../../../data/library/hafez/paths'
import { divan } from '../../../data/library/hafez/repository'
import { seo } from '../../../lib/seo'

export const Route = createFileRoute('/library/hafez/themes')({
  loader: async () => ({ map: await divan.themes() }),
  head: () => {
    const s = seo({
      title: 'نقشهٔ مضمون‌های غزل حافظ: می، باغ، شب، هجران، ریا',
      description: 'پنج مضمون بزرگ دیوان حافظ در ۴۹۵ غزل به شمارش واژه‌ها: باده، باغ، شب، هجران و ریا، و جایی که به هم می‌رسند؛ طبقه‌بندی ماشینی با روش آشکار.',
      path: THEMES_PATH,
      image: '/media/library/og-hafez.jpg',
    })
    return libraryHead(s)
  },
  component: function Page() {
    return <ThemesPage map={Route.useLoaderData().map} />
  },
})
