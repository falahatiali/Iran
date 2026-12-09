/* Share a page of the return-visit features: the system sheet where there is one, Telegram, or a copied link. */
import { useState } from 'react'
import { SITE_URL } from '../../lib/seo'
import { withUtm } from '../../lib/birthday/share'
import { shareUrl } from '../../lib/telegram/links'
import { track } from '../../lib/engagement'

export function ShareLinks({ path, text, title, what }: { path: string; text: string; title: string; what: string }) {
  const [copied, setCopied] = useState(false)
  const url = `${SITE_URL}${path}`
  const canShare = typeof navigator !== 'undefined' && typeof navigator.share === 'function'
  const done = (method: string) => track('retention_share', { what, method })

  async function share() {
    try { await navigator.share({ title, text, url: withUtm(url, 'web_share') }); done('web_share') } catch { /* dismissed */ }
  }
  async function copy() {
    try { await navigator.clipboard.writeText(`${text}\n${withUtm(url, 'copy')}`); setCopied(true); setTimeout(() => setCopied(false), 2200); done('copy') } catch { /* denied */ }
  }
  return (
    <div className="bd-share-btns">
      {canShare && <button type="button" className="bd-btn is-primary" onClick={() => void share()}>هم‌رسانی</button>}
      <a className="bd-btn" href={shareUrl(withUtm(url, 'telegram'), text)} target="_blank" rel="noopener noreferrer" onClick={() => done('telegram')}>تلگرام</a>
      <button type="button" className="bd-btn" onClick={() => void copy()} aria-live="polite">{copied ? 'رونوشت شد ✓' : 'رونوشت پیوند'}</button>
    </div>
  )
}
