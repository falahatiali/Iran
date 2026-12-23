/* Story mode of a dossier: its facts one by one on a full screen, moving on their own; made to be watched or
 * recorded. Escape, the close button or the last fact ends it. */
import { useCallback, useEffect, useRef, useState } from 'react'
import { quoteOf, type Fact } from '../../../lib/shahnameh/dossierView'

const PACE = 6000
const LAYER: Record<Fact['layer'], string> = { text: 'از متن شاهنامه', kin: 'تبارنامه', view: 'برداشت ما' }

export function StoryMode({ name, facts, onClose }: { name: string; facts: Fact[]; onClose: () => void }) {
  const [at, setAt] = useState(0)
  const [playing, setPlaying] = useState(true)
  const root = useRef<HTMLDivElement>(null)
  const last = facts.length - 1
  const go = useCallback((d: number) => setAt((i) => Math.min(last, Math.max(0, i + d))), [last])

  useEffect(() => {
    const el = root.current
    el?.focus()
    // a real full screen where the browser gives one; the fixed layer covers the page either way
    void el?.requestFullscreen?.().catch(() => {})
    const before = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => { document.body.style.overflow = before; if (document.fullscreenElement) void document.exitFullscreen().catch(() => {}) }
  }, [])
  useEffect(() => {
    if (!playing || at >= last) return
    const t = setTimeout(() => go(1), PACE)
    return () => clearTimeout(t)
  }, [at, playing, last, go])

  const fact = facts[at]
  const quote = fact.bayt ? quoteOf(fact.bayt) : undefined
  return (
    <div ref={root} className="par-show" role="dialog" aria-modal="true" aria-label={`حالت روایت: ${name}`} tabIndex={-1} data-step={at + 1}
      onKeyDown={(e) => {
        if (e.key === 'Escape') onClose()
        if (e.key === 'ArrowLeft') go(1)
        if (e.key === 'ArrowRight') go(-1)
        if (e.key === ' ') { e.preventDefault(); setPlaying((p) => !p) }
      }}>
      <div className="par-show-bar" aria-hidden="true">{facts.map((_, i) => <i key={i} className={i <= at ? 'is-done' : undefined} />)}</div>
      <span className="par-show-mark">iiraan.com · {LAYER[fact.layer]}</span>
      <div className="par-show-body" key={at} aria-live="polite">
        <p className="par-kicker">{fact.kicker}</p>
        <p className="par-show-big">{fact.big}</p>
        {fact.small && <p className="par-show-small">{fact.small}</p>}
        {quote && <p className="par-show-bayt"><span>{quote[0]}</span><span>{quote[1]}</span></p>}
      </div>
      <div className="par-show-ctl">
        <button type="button" className="par-btn" onClick={() => go(-1)} disabled={at === 0}>قبلی</button>
        <button type="button" className="par-btn" onClick={() => setPlaying((p) => !p)}>{playing ? 'ایست' : 'ادامه'}</button>
        <button type="button" className="par-btn" onClick={() => go(1)} disabled={at === last}>بعدی</button>
        <button type="button" className="par-btn is-gold" onClick={onClose}>بستن</button>
      </div>
    </div>
  )
}
