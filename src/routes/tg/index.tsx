import { createFileRoute } from '@tanstack/react-router'
import { TgHome } from '../../components/tg/TgHome'
import { getMiniAppHome } from '../../server/telegramApi'

export const Route = createFileRoute('/tg/')({
  loader: () => getMiniAppHome(),
  component: function Home() { return <TgHome data={Route.useLoaderData()} /> },
})
