import { createFileRoute, Outlet, useRouter } from '@tanstack/react-router'
import { useCallback } from 'react'
import { MiniAppProvider } from '../../components/tg/MiniApp'
import { OpenInTelegram } from '../../components/tg/OpenInTelegram'
import '../../components/tg/tg.css'

/** The Telegram Mini App (BotFather's Mini App URL is https://iiraan.com/tg). Not for search engines: it is the
 * site's own content in a Telegram frame, and its pages are reachable on the site itself. Telegram's script is
 * loaded by the root document (routes/__root.tsx), once per page load, never per navigation. */
export const Route = createFileRoute('/tg')({
  head: () => ({
    meta: [
      { title: 'تاریخ ایران در تلگرام' },
      { name: 'robots', content: 'noindex, follow' },
      { name: 'description', content: 'چیستان روزانه، جشن پیش رو و امروز در تاریخ ایران، در تلگرام.' },
    ],
  }),
  component: TgLayout,
})

function TgLayout() {
  const router = useRouter()
  const onTarget = useCallback((href: string) => { void router.navigate({ href, replace: true }) }, [router])
  return (
    <MiniAppProvider onTarget={onTarget}>
      <div className="tg-root">
        <OpenInTelegram />
        <Outlet />
      </div>
    </MiniAppProvider>
  )
}
