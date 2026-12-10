/* «هم‌رسانی»: the day's card as an image, in the size the reader picks (story, post or X), with their name on it if
 * they want. The system share sheet gets the image file itself where it can take files; elsewhere the card can be
 * saved, sent to Telegram or its link copied. Only the day and month travel, never the year; the name lives only in
 * the card's link, and only the cleaned form of it (lib/birthday/cardName.ts). A used share is noted on the reader's
 * own lookup (if it was logged). */
import { useEffect, useMemo, useState } from 'react'
import { SITE_URL } from '../../lib/seo'
import { cleanName, NAME_MAX } from '../../lib/birthday/cardName'
import { cardFileName, cardImagePath, cardPagePath } from '../../lib/birthday/cardLinks'
import { dayCardText } from '../../lib/birthday/cardText'
import { shareText, withUtm, type ShareMethod } from '../../lib/birthday/share'
import type { BirthdayDay } from '../../lib/birthday/types'
import { DAY_CARD_SIZES, type DayCardSize } from '../../lib/og/dayCard'
import { shareUrl } from '../../lib/telegram/links'
import { track } from '../../lib/engagement'

const SIZES = Object.keys(DAY_CARD_SIZES) as DayCardSize[]

/** the name as typed settles for a moment before a new card is drawn */
function useSettled<T>(value: T, ms: number): T {
  const [settled, setSettled] = useState(value)
  useEffect(() => { const t = setTimeout(() => setSettled(value), ms); return () => clearTimeout(t) }, [value, ms])
  return settled
}

export function ShareBar({ day, onShared, telegramShare }: {
  day: BirthdayDay
  onShared?: (m: ShareMethod) => void
  /** inside Telegram: open Telegram's own share sheet; returns false when it could not */
  telegramShare?: (url: string, text: string) => boolean
}) {
  const key = day.birthday.key
  const [typed, setTyped] = useState('')
  const [size, setSize] = useState<DayCardSize>('story')
  const [copied, setCopied] = useState(false)
  const [file, setFile] = useState<File | null>(null)
  const name = cleanName(useSettled(typed, 600))
  const image = cardImagePath(key, size, name)
  const page = `${SITE_URL}${cardPagePath(key, name)}`
  const text = useMemo(() => shareText(dayCardText(day, name)), [day, name])
  const done = (m: ShareMethod) => { onShared?.(m); track('birthday_share', { method: m, day: key, size }) }

  // the image is fetched ahead, so the share sheet opens straight from the tap (Safari needs that)
  useEffect(() => {
    let live = true
    setFile(null)
    fetch(image).then((r) => (r.ok ? r.blob() : null)).then((b) => {
      if (live && b) setFile(new File([b], cardFileName(key, size), { type: b.type || 'image/png' }))
    }).catch(() => { /* the save link still works */ })
    return () => { live = false }
  }, [image, key, size])

  const nav = typeof navigator !== 'undefined' ? navigator : null
  const canShareFile = !!file && !!nav?.canShare?.({ files: [file] })
  const canShareLink = typeof nav?.share === 'function'

  async function share() {
    try {
      if (canShareFile) await nav!.share({ files: [file!], title: 'شناسنامهٔ تاریخی روز من', text: `${text}\n${withUtm(page, 'web_share')}` })
      else await nav!.share({ title: 'شناسنامهٔ تاریخی روز من', text, url: withUtm(page, 'web_share') })
      done('web_share')
    } catch { /* dismissed */ }
  }
  async function copy() {
    try { await navigator.clipboard.writeText(`${text}\n${withUtm(page, 'copy')}`); setCopied(true); setTimeout(() => setCopied(false), 2200); done('copy') } catch { /* denied */ }
  }
  function telegram() {
    const link = withUtm(page, 'telegram')
    if (telegramShare?.(link, text)) { done('telegram'); return }
    window.open(shareUrl(link, text), '_blank', 'noopener,noreferrer')
    done('telegram')
  }

  const { w, h } = DAY_CARD_SIZES[size]
  return (
    <div className="bd-share">
      <p className="bd-kicker">کارت روز تو</p>
      <div className="bd-share-opts">
        <label className="bd-share-name">
          <span>نامت روی کارت (اختیاری)</span>
          <input type="text" value={typed} maxLength={NAME_MAX + 8} autoComplete="given-name" enterKeyHint="done" placeholder="مثلاً سارا"
            onChange={(e) => setTyped(e.target.value)} />
        </label>
        <div className="bd-share-sizes" role="radiogroup" aria-label="اندازهٔ کارت">
          {SIZES.map((s) => (
            <button key={s} type="button" role="radio" aria-checked={size === s} className={`bd-chip${size === s ? ' is-on' : ''}`} onClick={() => setSize(s)}>
              {DAY_CARD_SIZES[s].label}
            </button>
          ))}
        </div>
      </div>
      <div className="bd-share-frame" data-size={size}>
        <img className="bd-share-card" src={image} alt={`کارت هم‌رسانی ${day.labels.jalali}`} width={w} height={h} decoding="async" />
      </div>
      <p className="bd-share-lead">فقط روز و ماه روی کارت و در پیوند است، نه سال. نامت را فقط اگر خودت بنویسی می‌گذاریم.</p>
      <div className="bd-share-btns">
        {canShareLink && !telegramShare && <button type="button" className="bd-btn is-primary" onClick={() => void share()}>هم‌رسانی</button>}
        <a className={`bd-btn${!canShareLink && !telegramShare ? ' is-primary' : ''}`} href={image} download={cardFileName(key, size)} onClick={() => done('save')}>ذخیرهٔ تصویر</a>
        <button type="button" className={`bd-btn ${telegramShare ? 'is-primary' : ''}`} onClick={telegram}>تلگرام</button>
        <button type="button" className="bd-btn" onClick={() => void copy()} aria-live="polite">{copied ? 'رونوشت شد ✓' : 'رونوشت پیوند کارت'}</button>
      </div>
    </div>
  )
}
