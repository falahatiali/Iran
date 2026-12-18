import { createFileRoute } from '@tanstack/react-router'
import { libraryHead } from '../../../components/library/head'
import { ShamsLandingPage } from '../../../components/library/shams/ShamsLandingPage'
import { SHAMS_PATH } from '../../../data/library/shams/paths'
import { seo } from '../../../lib/seo'

export const Route = createFileRoute('/library/shams/')({
  head: () => {
    const s = seo({
      title: 'دیوان شمس تبریزی (۳٬۲۳۰ غزل کامل با کتاب‌خوان و فوکوس) · کتابخانهٔ ادب پارسی',
      description: 'مجموعهٔ کامل ۳٬۲۳۰ غزل دیوان شمس مولانا (۳۴٬۶۶۱ بیت) با حالت کتاب‌خوان و فوکوس بیت‌به‌بیت، معنی هر بیت، واژه‌نامهٔ عرفانی و تفأل.',
      path: SHAMS_PATH,
      image: '/media/library/og-shams.jpg',
    })
    return libraryHead(s)
  },
  component: ShamsLandingPage,
})
