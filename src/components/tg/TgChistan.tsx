import { useMemo, useState } from 'react'
import { shareLines, type DayResult } from '../../lib/chistan/game'
import { SITE_URL } from '../../lib/seo'
import { miniAppLink } from '../../lib/telegram/startParam'
import { shareUrl } from '../../lib/telegram/links'
import { ChistanPage } from '../chistan/ChistanPage'
import type { ChistanHost } from '../chistan/host'
import { MainAction, useMiniApp } from './MiniApp'

/** The daily game, unchanged, inside Telegram: haptics on every verdict, the result shared through Telegram's own
 * share sheet (spoiler-free, with a link that opens the Mini App when one is configured), and the main button. */
export function TgChistan({ requested }: { requested?: string }) {
  const { wa, config, impact, notify } = useMiniApp()
  const [share, setShare] = useState<(() => void) | null>(null)

  const host = useMemo<ChistanHost>(() => ({
    route: '/tg/chistan',
    feel: (f) => { if (f === 'win') notify('success'); else if (f === 'lose') { notify('error'); impact('heavy') } else notify('warning') },
    share: (date: string, r: DayResult, streak: number) => {
      if (!wa) return false
      const link = config?.link ? miniAppLink(config.link, { kind: 'chistan' }) : `${SITE_URL}/chistan`
      wa.openTelegramLink(shareUrl(link, shareLines(date, r, streak).join('\n')))
      impact('light')
      return true
    },
    // a function in state must be wrapped, or React would call it as an updater
    onShareReady: (fn) => setShare(() => fn),
  }), [wa, config, impact, notify])

  return (
    <div className="tg-night tg-chistan">
      <ChistanPage requested={requested} host={host} />
      <MainAction text={wa && share ? 'هم‌رسانی نتیجه در تلگرام' : null} onClick={() => share?.()} />
    </div>
  )
}
