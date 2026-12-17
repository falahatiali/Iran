/* A link to a part of a long page (`/explore#dynasties`) lands on it once; cards above it that fill in after the
 * first paint (the daily corner, the reader's path, the follow card) then push it out of view. This keeps the target
 * in place while the page is still settling, and lets go as soon as the reader touches the page. */
export function keepHashInView(id: string, ms = 3000): () => void {
  const el = typeof document === 'undefined' ? null : document.getElementById(id)
  if (!el || typeof ResizeObserver === 'undefined') return () => undefined
  let done = false
  const align = () => { if (!done) el.scrollIntoView({ block: 'start' }) }
  const ro = new ResizeObserver(align)
  const events = ['wheel', 'touchstart', 'keydown', 'pointerdown'] as const
  const end = () => {
    if (done) return
    done = true
    ro.disconnect()
    window.clearTimeout(timer)
    for (const e of events) window.removeEventListener(e, end)
  }
  const timer = window.setTimeout(end, ms)
  for (const e of events) window.addEventListener(e, end, { passive: true })
  // the page grows when a late card fills in: the body's height is what changes
  ro.observe(document.body)
  align()
  return end
}
