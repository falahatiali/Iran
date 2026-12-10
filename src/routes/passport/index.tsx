import { createFileRoute } from '@tanstack/react-router'
import { PassportPage } from '../../components/passport/PassportPage'
import { ogImage } from '../../lib/og/card'
import { seo } from '../../lib/seo'
import { getPassportCatalog } from '../../server/passportApi'

/** «گذرنامهٔ تاریخ»: the catalog is prerendered; the reader's stamps fill in from this browser. */
export const Route = createFileRoute('/passport/')({
  loader: () => getPassportCatalog(),
  staleTime: Infinity,
  head: () => seo({
    title: 'گذرنامهٔ تاریخ ایران',
    description: 'گذرنامهٔ تو در تاریخ ایران: هر دودمانی که بخوانی، مُهرش در گذرنامه‌ات می‌خورد. دوران‌ها را کامل کن، نشان بگیر و پیشرفتت را هم‌رسانی کن؛ بی‌نیاز از ثبت‌نام.',
    path: '/passport',
    image: ogImage('passport', 'cover'),
  }),
  component: function Passport() {
    return <PassportPage catalog={Route.useLoaderData()} />
  },
})
