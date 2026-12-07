/* Keeps a Telegram Mini App session feeling native on every page it visits, the site's own pages included:
 * Telegram's header back button walks the in-app history (and leads home to /tg when there is none), link clicks
 * stay inside the webview through the router or open in Telegram / the browser, and the header colour follows the
 * page. Mounted once in the root layout; outside Telegram it does nothing. */
import { useRouter, useRouterState } from '@tanstack/react-router'
import { useEffect, useState } from 'react'
import { isMiniAppPath, MINI_APP_ROOT, routeLink } from '../../lib/telegram/links'
import { supports, webApp, type TelegramWebApp } from '../../lib/telegram/webapp'

/** the site's own night (--color-night), for Telegram's header over the site's pages */
const NIGHT = '#070d1f'

export function TelegramBridge() {
  const router = useRouter()
  const pathname = useRouterState({ select: (s) => s.location.pathname })
  const [wa, setWa] = useState<TelegramWebApp | null>(null)
  useEffect(() => setWa(webApp()), [])

  useEffect(() => {
    if (!wa) return
    if (pathname === MINI_APP_ROOT) wa.BackButton.hide()
    else wa.BackButton.show()
    const back = () => {
      if (router.history.canGoBack()) router.history.back()
      else void router.navigate({ to: MINI_APP_ROOT, replace: true })
    }
    wa.BackButton.onClick(back)
    return () => wa.BackButton.offClick(back)
  }, [wa, pathname, router])

  useEffect(() => {
    if (!wa) return
    const ours = isMiniAppPath(pathname)
    // any #RRGGBB needs Bot API 6.9; older clients get Telegram's own colours on every page
    if (!ours && !supports(wa, '6.9')) return
    try {
      wa.setHeaderColor(ours ? 'bg_color' : NIGHT)
      wa.setBackgroundColor(ours ? 'bg_color' : NIGHT)
      if (supports(wa, '7.10')) wa.setBottomBarColor?.(ours ? 'bottom_bar_bg_color' : NIGHT)
    } catch { /* an older client refused a colour: keep its own */ }
  }, [wa, pathname])

  useEffect(() => {
    if (!wa) return
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
      const a = (e.target as Element | null)?.closest?.('a[href]') as HTMLAnchorElement | null
      if (!a || a.hasAttribute('download')) return
      const r = routeLink(a.getAttribute('href') ?? '', location.href)
      if (r.kind === 'ignore') return
      e.preventDefault()
      if (r.kind === 'internal') void router.navigate({ href: r.href })
      else if (r.kind === 'telegram') wa.openTelegramLink(r.url)
      else wa.openLink(r.url)
    }
    document.addEventListener('click', onClick)
    return () => document.removeEventListener('click', onClick)
  }, [wa, router])

  return null
}
