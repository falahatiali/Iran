import { createFileRoute } from '@tanstack/react-router'
import { libraryHead } from '../../../components/library/head'
import { KhamsehLandingPage } from '../../../components/library/khamseh/KhamsehLandingPage'
import { KHAMSEH_PATH } from '../../../data/library/khamseh/paths'
import { seo } from '../../../lib/seo'

export const Route = createFileRoute('/library/khamseh/')({
  head: () => {
    const s = seo({
      title: 'خمسهٔ نظامی گنجوی (پنج گنج کامل با کتاب‌خوان و فوکوس) · کتابخانهٔ ادب پارسی',
      description: 'متن کامل پنج گنج نظامی گنجوی (مخزن‌الاسرار، خسرو و شیرین، لیلی و مجنون، هفت‌پیکر و اسکندرنامه) در ۳۷۸ بخش و ۲۷٬۷۴۱ بیت با کتاب‌خوان فوکوس و معنی.',
      path: KHAMSEH_PATH,
      image: '/media/library/og-khamseh.jpg',
    })
    return libraryHead(s)
  },
  component: KhamsehLandingPage,
})
