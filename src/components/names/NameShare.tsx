/* Share a name: pick one of three card sizes, then send it (the system sheet with the image where files can be
 * shared, else with the link), save the image, or send the name's own link by Telegram or copy. The buttons fetch
 * the image themselves, so no link to a card file sits in the page. */
import { useEffect, useState } from 'react'
import { shareUrl } from '../../lib/telegram/links'
import { track } from '../../lib/engagement'
import { shareText } from '../../lib/names/labels'
import { cardFile, cardUrl, sharedLink, sizeById, type ShareMedium, type ShareSizeId } from '../../lib/names/share'
import { SHARE_SIZES } from '../../lib/og/nameCard'
import type { NameEntry } from '../../data/names/types'

async function cardFileOf(slug: string, id: ShareSizeId): Promise<File> {
  const size = sizeById(id)
  const blob = await (await fetch(cardUrl(slug, size))).blob()
  return new File([blob], cardFile(slug, size), { type: 'image/jpeg' })
}

export function NameShare({ entry }: { entry: NameEntry }) {
  const [id, setId] = useState<ShareSizeId>('post')
  const [copied, setCopied] = useState(false)
  const [busy, setBusy] = useState(false)
  // known only in the browser: set after hydration, so the server's HTML and the first render agree
  const [canShare, setCanShare] = useState(false)
  useEffect(() => setCanShare(typeof navigator.share === 'function'), [])
  const size = sizeById(id)
  const text = shareText(entry)
  const done = (method: ShareMedium) => track('name_share', { method, size: id })

  async function share() {
    setBusy(true)
    try {
      const file = await cardFileOf(entry.slug, id).catch(() => null)
      const data: ShareData = { title: `نام ${entry.name} در تاریخ ایران`, text, url: sharedLink(entry.slug, 'web_share') }
      if (file && navigator.canShare?.({ files: [file] })) data.files = [file]
      await navigator.share(data)
      done('web_share')
    } catch { /* dismissed */ } finally { setBusy(false) }
  }
  async function save() {
    setBusy(true)
    try {
      const file = await cardFileOf(entry.slug, id)
      const href = URL.createObjectURL(file)
      const a = document.createElement('a')
      a.href = href
      a.download = file.name
      a.click()
      setTimeout(() => URL.revokeObjectURL(href), 4000)
      done('image')
    } catch { /* offline */ } finally { setBusy(false) }
  }
  async function copy() {
    try { await navigator.clipboard.writeText(`${text}\n${sharedLink(entry.slug, 'copy')}`); setCopied(true); setTimeout(() => setCopied(false), 2200); done('copy') } catch { /* denied */ }
  }
  return (
    <section className="bd-card nm-share" aria-labelledby="nm-share">
      <p className="bd-kicker" id="nm-share">کارت نامت را هم‌رسانی کن</p>
      <div className="nm-sizes" role="radiogroup" aria-label="اندازهٔ کارت">
        {SHARE_SIZES.map((z) => (
          <button key={z.id} type="button" role="radio" aria-checked={id === z.id} className={`nm-size${id === z.id ? ' is-on' : ''}`} onClick={() => setId(z.id)}>
            <b>{z.label}</b><small>{z.hint}</small>
          </button>
        ))}
      </div>
      <div className="nm-preview">
        <img key={size.id} src={cardUrl(entry.slug, size)} alt={`کارت ${size.label} نام ${entry.name}`} width={size.w} height={size.h} decoding="async" data-size={size.id} />
      </div>
      <div className="bd-share-btns" style={{ marginTop: '1rem' }}>
        {canShare && <button type="button" className="bd-btn is-primary" disabled={busy} onClick={() => void share()}>هم‌رسانی</button>}
        <button type="button" className="bd-btn" disabled={busy} onClick={() => void save()}>ذخیرهٔ تصویر</button>
        <a className="bd-btn" href={shareUrl(sharedLink(entry.slug, 'telegram'), text)} target="_blank" rel="noopener noreferrer" onClick={() => done('telegram')}>تلگرام</a>
        <button type="button" className="bd-btn" onClick={() => void copy()} aria-live="polite">{copied ? 'رونوشت شد ✓' : 'رونوشت پیوند'}</button>
      </div>
      <p className="rt-note">استوری ۱۰۸۰ در ۱۹۲۰ برای استوری اینستاگرام و تلگرام، پست ۱۰۸۰ در ۱۳۵۰ برای فید، افقی ۱۲۰۰ در ۶۷۵ برای X و گفتگو. پیوندی که با کارت می‌رود، برگ همین نام است و پیش‌نمایش خودش را دارد. روی کارت فقط همان چیزی آمده که در این برگ با منبع آمده است.</p>
    </section>
  )
}
