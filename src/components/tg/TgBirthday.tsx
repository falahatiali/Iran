import { useEffect, useMemo, useState } from 'react'
import { parseKey } from '../../lib/birthday/date'
import type { BirthdayDay } from '../../lib/birthday/types'
import { miniAppLink } from '../../lib/telegram/startParam'
import { shareUrl } from '../../lib/telegram/links'
import { getBirthdayDay } from '../../server/birthdayApi'
import { BirthdayExperience, type BirthdayHost } from '../birthday/BirthdayExperience'
import { BirthdayHero } from '../birthday/BirthdayHero'
import { MainAction, useMiniApp } from './MiniApp'

/** «تولد تو در تاریخ ایران» inside Telegram: the main button reveals, every pick ticks, the reveal buzzes, and the
 * share goes through Telegram's own sheet with a link that opens this screen on the same day. The lookup carries
 * Telegram's signed launch data, so the server can keep the Telegram id only after checking it. */
export function TgBirthday({ requested }: { requested?: string }) {
  const { wa, config, select, notify, impact } = useMiniApp()
  const [initial, setInitial] = useState<BirthdayDay | null>(null)
  useEffect(() => {
    const md = parseKey(requested)
    if (!md) return
    let live = true
    getBirthdayDay({ data: { birthday: { calendar: 'jalali', ...md } } }).then((d) => { if (live) setInitial(d) }).catch(() => undefined)
    return () => { live = false }
  }, [requested])

  const host = useMemo<BirthdayHost>(() => ({
    source: 'telegram_miniapp',
    path: '/tg/birthday',
    initData: wa?.initData,
    feel: (f) => { if (f === 'pick') select(); else if (f === 'reveal') { notify('success'); impact('medium') } else notify('error') },
    telegramShare: wa ? (url, text) => {
      const key = /\/birthday\/(\d{2}-\d{2})/.exec(url)?.[1]
      const link = config?.link && key ? miniAppLink(config.link, { kind: 'birthday', day: key }) : url
      wa.openTelegramLink(shareUrl(link, text))
      impact('light')
      return true
    } : undefined,
    mainAction: wa ? (text, onClick) => <MainAction text={text} onClick={onClick} shine /> : undefined,
  }), [wa, config, select, notify, impact])

  return (
    <div className="tg-night tg-birthday">
      <BirthdayExperience key={initial?.birthday.key ?? 'new'} initial={initial} host={host} intro={<BirthdayHero />} />
    </div>
  )
}
