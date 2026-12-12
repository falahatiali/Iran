import { createFileRoute } from '@tanstack/react-router'
import { GanjLanding } from '../../components/ganj/GanjLanding'
import { seo } from '../../lib/seo'

export const Route = createFileRoute('/ganjnameh/')({
  head: () => seo({
    title: 'گنج‌نامه: بازی معما، از درِ خانه تا دل کوه',
    description: 'از درِ خانه‌ات راه بیفت و به دل الوند بزن. هفت خان و چهل‌ونه معمای سخت. معمای هر مسافر فقط مال خود اوست و کمتر کسی به گنج می‌رسد.',
    path: '/ganjnameh',
  }),
  component: GanjLanding,
})
