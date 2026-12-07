import { createFileRoute } from '@tanstack/react-router'
import { TgHome } from '../../components/tg/TgHome'
import { getMiniAppHome } from '../../server/telegramApi'

export const Route = createFileRoute('/tg/')({
  head: () => ({
    meta: [
      { title: 'تاریخ ایران در تلگرام' },
      { name: 'robots', content: 'noindex, follow' },
      { name: 'description', content: 'چیستان روزانه، جشن پیش رو و امروز در تاریخ ایران، در تلگرام.' },
    ],
  }),
  loader: () => getMiniAppHome(),
  component: function Home() { return <TgHome data={Route.useLoaderData()} /> },
})
