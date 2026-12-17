/* The card and its buttons, shared by every feature that ends in an image to send: the preview, the size chips, the
 * system share sheet with the image file (where the browser has one), save, Telegram, WhatsApp and copy-link. The
 * image is drawn by the server; this only shows it and hands it on. Each use reports to lib/share/steps.ts under
 * the feature's own name. */
import { useState } from 'react'
import { SITE_URL } from '../../lib/seo'
import { shareUrl } from '../../lib/telegram/links'
import { step, type Feature, type StepProps } from '../../lib/share/steps'
import { useCardFile } from './useCardFile'
import './share.css'

export interface CardSize { w: number; h: number; label: string }

const withUtm = (url: string, source: string, medium: string) => `${url}${url.includes('?') ? '&' : '?'}utm_source=${source}&utm_medium=${medium}`

export function ShareCard<S extends string>({ feature, sizes, initial, image, fileName, page, text, title, facts, note, onShared }: {
  feature: Feature
  sizes: Record<S, CardSize>
  initial: S
  /** site-relative path of the image in a size */
  image: (size: S) => string
  fileName: (size: S) => string
  /** site-relative path of the page a shared link opens */
  page: string
  /** the words that travel with the card (also the image's alt) */
  text: string
  /** the share sheet's title */
  title: string
  /** what the step log should know about this card: ids, counts and flags only */
  facts: StepProps
  note?: string
  onShared?: (method: string) => void
}) {
  const [size, setSize] = useState<S>(initial)
  const [copied, setCopied] = useState(false)
  const src = image(size)
  const name = fileName(size)
  const card = useCardFile(src, name)
  const link = `${SITE_URL}${page}`
  const source = `${feature.replace(/-/g, '_')}_share`
  const report = (what: string, method?: string) => { step(feature, what, { ...facts, size, ...(method ? { method } : {}) }); onShared?.(method ?? what) }

  const nav = typeof navigator !== 'undefined' ? navigator : null
  const canShareFile = !!card.file && !!nav?.canShare?.({ files: [card.file] })
  const canShare = typeof nav?.share === 'function'

  async function share() {
    try {
      if (canShareFile) await nav!.share({ files: [card.file!], title, text: `${text}\n${withUtm(link, source, 'web_share')}` })
      else await nav!.share({ title, text, url: withUtm(link, source, 'web_share') })
      report('share', canShareFile ? 'file' : 'link')
    } catch { /* dismissed */ }
  }
  async function copy() {
    try {
      await navigator.clipboard.writeText(`${text}\n${withUtm(link, source, 'copy')}`)
      setCopied(true); setTimeout(() => setCopied(false), 2200)
      report('copy-link')
    } catch { /* denied */ }
  }
  const open = (method: 'telegram' | 'whatsapp') => {
    const l = withUtm(link, source, method)
    window.open(method === 'telegram' ? shareUrl(l, text) : `https://wa.me/?text=${encodeURIComponent(`${text}\n${l}`)}`, '_blank', 'noopener,noreferrer')
    report('share', method)
  }

  const { w, h } = sizes[size]
  const keys = Object.keys(sizes) as S[]
  return (
    <section className="sc" aria-label="کارت و هم‌رسانی">
      <div className="sc-frame" style={{ aspectRatio: `${w} / ${h}`, maxWidth: `${Math.min(34, (w / h) * 30).toFixed(1)}rem` }} data-loading={card.url ? undefined : 'true'}>
        {card.url
          ? <img className="sc-card" src={card.url} alt={text} width={w} height={h} decoding="async" />
          : <div className="sc-wait" role="status">{card.failed ? 'کارت کشیده نشد. چند لحظهٔ دیگر دوباره امتحان کن.' : 'کارت در حال کشیده شدن…'}</div>}
      </div>
      <div className="sc-sizes" role="radiogroup" aria-label="اندازهٔ کارت">
        {keys.map((s) => (
          <button key={s} type="button" role="radio" aria-checked={size === s} className={`sc-chip${size === s ? ' is-on' : ''}`} onClick={() => { setSize(s); step(feature, 'pick-size', { size: s }) }}>
            {sizes[s].label}
          </button>
        ))}
      </div>
      <div className="sc-actions">
        {canShare && <button type="button" className="sc-btn is-primary" onClick={() => void share()}>فرستادن کارت</button>}
        <a className={`sc-btn${canShare ? '' : ' is-primary'}`} href={card.url ?? src} download={name} onClick={() => report('save-image')}>ذخیرهٔ تصویر</a>
        <button type="button" className="sc-btn" onClick={() => open('telegram')}>تلگرام</button>
        <button type="button" className="sc-btn" onClick={() => open('whatsapp')}>واتس‌اپ</button>
        <button type="button" className="sc-btn" onClick={() => void copy()} aria-live="polite">{copied ? 'رونوشت شد ✓' : 'رونوشت پیوند'}</button>
      </div>
      {note && <p className="sc-note">{note}</p>}
    </section>
  )
}
