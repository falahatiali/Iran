/* Share a birthday's page: the system share sheet where there is one, Telegram's, or a copied link. Only the day and
 * month are in the link. A used share is noted on the reader's own lookup (if it was logged). */
import { useState } from 'react'
import { SITE_URL } from '../../lib/seo'
import { birthdayPath, shareText, withUtm } from '../../lib/birthday/share'
import type { BirthdayDay } from '../../lib/birthday/types'
import { shareUrl } from '../../lib/telegram/links'
import { track } from '../../lib/engagement'

export type ShareMethod = 'web_share' | 'copy' | 'telegram'

export function ShareBar({ day, onShared, telegramShare }: {
  day: BirthdayDay
  onShared?: (m: ShareMethod) => void
  /** inside Telegram: open Telegram's own share sheet; returns false when it could not */
  telegramShare?: (url: string, text: string) => boolean
}) {
  const [copied, setCopied] = useState(false)
  const url = `${SITE_URL}${birthdayPath(day.birthday.key)}`
  const text = shareText(day)
  const done = (m: ShareMethod) => { onShared?.(m); track('birthday_share', { method: m, day: day.birthday.key }) }
  const canShare = typeof navigator !== 'undefined' && typeof navigator.share === 'function'

  async function share() {
    try { await navigator.share({ title: 'تولد تو در تاریخ ایران', text, url: withUtm(url, 'web_share') }); done('web_share') } catch { /* dismissed */ }
  }
  async function copy() {
    try { await navigator.clipboard.writeText(`${text}\n${withUtm(url, 'copy')}`); setCopied(true); setTimeout(() => setCopied(false), 2200); done('copy') } catch { /* denied */ }
  }
  function telegram() {
    const link = withUtm(url, 'telegram')
    if (telegramShare?.(link, text)) { done('telegram'); return }
    window.open(shareUrl(link, text), '_blank', 'noopener,noreferrer')
    done('telegram')
  }

  return (
    <div className="bd-share">
      <img className="bd-share-card" src={`/og/birthday/${day.birthday.key}.jpg`} alt={`کارت هم‌رسانی ${day.labels.jalali}`} width={1200} height={630} loading="lazy" decoding="async" />
      <p className="bd-share-lead">زادروزت را با دوستانت هم‌رسانی کن؛ فقط روز و ماه در پیوند است، نه سال.</p>
      <div className="bd-share-btns">
        {canShare && !telegramShare && <button type="button" className="bd-btn is-primary" onClick={() => void share()}>هم‌رسانی</button>}
        <button type="button" className={`bd-btn ${telegramShare ? 'is-primary' : ''}`} onClick={telegram}>تلگرام</button>
        <button type="button" className="bd-btn" onClick={() => void copy()} aria-live="polite">{copied ? 'رونوشت شد ✓' : 'رونوشت پیوند'}</button>
      </div>
    </div>
  )
}
