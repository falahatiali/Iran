import { createFileRoute } from '@tanstack/react-router'
import { JourneysPage } from '../components/progress/JourneysPage'
import { seo } from '../lib/seo'
import { getJourneys } from '../server/engageApi'

export const Route = createFileRoute('/journeys')({
  loader: () => getJourneys(),
  staleTime: Infinity,
  head: () => seo({ title: 'سفرها: تاریخ ایران گام به گام', description: 'مسیرهای گام به گام از میان صفحه‌های سایت: از کوروش تا پهلوی در ۲۰ قدم، ۱۹ روز با شاهنامه و حافظ با شرح، و نوار پیشرفت برای هر مسیر.', path: '/journeys' }),
  component: Page,
})

function Page() {
  return <JourneysPage journeys={Route.useLoaderData()} />
}
