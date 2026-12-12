/* Has this part of the page been seen, and is it on screen now? The camp plays its entrance once, the first time it
 * is seen, and lets its slow animations rest while it is out of view. Without IntersectionObserver both are true. */
import { useEffect, useState } from 'react'

export function useInView<T extends Element>(): { ref: (el: T | null) => void; seen: boolean; live: boolean } {
  const [el, ref] = useState<T | null>(null)
  const [state, setState] = useState({ seen: false, live: false })
  useEffect(() => {
    if (!el) return
    if (typeof IntersectionObserver === 'undefined') { setState({ seen: true, live: true }); return }
    const io = new IntersectionObserver(([e]) => {
      const on = e.isIntersecting
      setState((s) => (s.live === on && (s.seen || !on) ? s : { seen: s.seen || on, live: on }))
    }, { rootMargin: '0px 0px -10% 0px' })
    io.observe(el)
    return () => io.disconnect()
  }, [el])
  return { ref, ...state }
}
