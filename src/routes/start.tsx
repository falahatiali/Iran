import { createFileRoute } from '@tanstack/react-router'
import { StartPage } from '../components/start/StartPage'
import { seo } from '../lib/seo'
import { getJourneys } from '../server/engageApi'

export const Route = createFileRoute('/start')({
  loader: () => getJourneys(),
  staleTime: Infinity,
  head: () => seo({ title: 'از اینجا شروع کنید', description: 'راهنمای پنج‌دقیقه‌ای «تاریخ ایران» برای تازه‌واردها: سایت چطور نوشته می‌شود، چهار ایستگاه نخست، بخش‌های روزانه و سفرهای گام به گام.', path: '/start' }),
  component: Page,
})

function Page() {
  return <StartPage journeys={Route.useLoaderData()} />
}
