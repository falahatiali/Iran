import { createFileRoute } from '@tanstack/react-router'
import { libraryHead } from '../../../components/library/head'
import { MasnaviLandingPage } from '../../../components/library/masnavi/MasnaviLandingPage'
import { MASNAVI_PATH } from '../../../data/library/masnavi/paths'
import { seo } from '../../../lib/seo'

export const Route = createFileRoute('/library/masnavi/')({
  head: () => {
    const s = seo({
      title: 'مثنوی معنوی مولانا (شش دفتر کامل با کتاب‌خوان و فوکوس) · کتابخانهٔ ادب پارسی',
      description: 'متن کامل شش دفتر مثنوی معنوی مولانا (۹۷۲ بخش و ۲۵٬۶۳۷ بیت) با حالت کتاب‌خوان و فوکوس بیت‌به‌بیت، معنی هر بیت و واژه‌نامهٔ عرفانی.',
      path: MASNAVI_PATH,
      image: '/media/library/og-masnavi.jpg',
    })
    return libraryHead(s)
  },
  component: MasnaviLandingPage,
})
