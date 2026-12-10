import { useEffect } from 'react'

/** Cards below the fold rise out of the soil as they scroll in. Only transform and opacity move; with reduced motion
 * (or without JS, or without IntersectionObserver) nothing is ever hidden. */
export function useEmerge(selector: string) {
  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined' || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const fold = window.innerHeight
    const els = [...document.querySelectorAll<HTMLElement>(selector)].filter((el) => el.getBoundingClientRect().top > fold)
    els.forEach((el) => el.classList.add('is-buried'))
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) {
        if (!e.isIntersecting) continue
        e.target.classList.remove('is-buried')
        io.unobserve(e.target)
      }
    }, { rootMargin: '0px 0px -8% 0px' })
    els.forEach((el) => io.observe(el))
    return () => { io.disconnect(); els.forEach((el) => el.classList.remove('is-buried')) }
  }, [selector])
}
