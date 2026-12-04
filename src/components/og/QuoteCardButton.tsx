import { useState } from 'react'
import { ogImage } from '../../lib/og/card'
import { quoteId } from '../../lib/og/quoteId'
import { track } from '../../lib/engagement'
import { shareOrDownload } from '../verse/verseCard'

/** Shares the build-time card of one sourced quote (public/og/quote/…), or downloads it. */
export function QuoteCardButton({ slug, quote, name }: { slug: string; quote: { text: string; fa: string }; name: string }) {
  const [busy, setBusy] = useState(false)
  const id = quoteId(slug, quote)
  const onClick = async () => {
    setBusy(true)
    try {
      const res = await fetch(ogImage('quote', id))
      const blob = res.ok ? await res.blob() : null
      const how = await shareOrDownload(blob, `iiraan-${id}.jpg`, `«${quote.fa}» (${name})\n${window.location.origin}${window.location.pathname}`)
      if (how !== 'none') track('share', { method: 'image_card', content_type: 'quote_card', item_id: slug })
    } finally { setBusy(false) }
  }
  return (
    <button type="button" onClick={onClick} disabled={busy} data-quote-card={id}
      className="quote-card-btn ms-2 inline-flex items-center gap-1 rounded-full border border-gold/30 px-2.5 py-0.5 text-[0.7rem] text-gold hover:bg-gold/10 disabled:opacity-50 align-middle">
      <svg viewBox="0 0 24 24" width="12" height="12" aria-hidden="true"><path fill="currentColor" d="M18 16a3 3 0 0 0-2.4 1.2l-6.7-3.4a3 3 0 0 0 0-1.6l6.7-3.4A3 3 0 1 0 15 7l-6.7 3.4a3 3 0 1 0 0 3.2L15 17a3 3 0 1 0 3-1z" /></svg>
      {busy ? '…' : 'کارت این گفته'}
    </button>
  )
}
