import { createFileRoute } from '@tanstack/react-router'
import { libraryHead } from '../../../components/library/head'
import { GhazaliyatLandingPage } from '../../../components/library/ghazaliyat/GhazaliyatLandingPage'
import { GHAZALIYAT_PATH } from '../../../data/library/ghazaliyat/paths'
import { seo } from '../../../lib/seo'

export const Route = createFileRoute('/library/ghazaliyat/')({
  head: () => {
    const s = seo({
      title: 'دیوان و غزلیات سعدی (۶۳۷ غزل کامل با کتاب‌خوان و فوکوس) · کتابخانهٔ ادب پارسی',
      description: 'مجموعهٔ کامل ۶۳۷ غزل دیوان سعدی شیرازی با حالت کتاب‌خوان و فوکوس بیت‌به‌بیت، معنی هر بیت، واژه‌نامهٔ کلاسیک و وزن عروضی.',
      path: GHAZALIYAT_PATH,
      image: '/media/library/og-ghazaliyat.jpg',
    })
    return libraryHead(s)
  },
  component: GhazaliyatLandingPage,
})
