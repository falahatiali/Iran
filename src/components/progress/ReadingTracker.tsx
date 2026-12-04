import { useRouterState } from '@tanstack/react-router'
import { useEffect } from 'react'
import { progressStore } from '../../lib/progress/store'
import { EMPTY_READING, readableKind, recordVisit, type ReadingState } from '../../lib/progress/reading'

const SUFFIX = / \| تاریخ ایران$/

/** Where the reader is on a reading page: the furthest scroll point and the bayt in view, saved on this device.
 * Renders nothing; feeds «ادامه بده» and the journeys. */
export function ReadingTracker() {
  const pathname = useRouterState({ select: (s) => s.location.pathname })
  useEffect(() => {
    const kind = readableKind(pathname)
    if (!kind) return
    const started = Date.now()
    let pct = 0, anchor: string | undefined, dirty = false, timer = 0, title = ''
    const measure = () => {
      title = document.title.replace(SUFFIX, '').trim() || title
      const h = document.documentElement.scrollHeight - window.innerHeight
      pct = Math.max(pct, h > 0 ? Math.min(1, window.scrollY / h) : 1)
      // the last bayt (or line) whose top has passed 40 % of the screen
      const marks = document.querySelectorAll<HTMLElement>('[data-vr-bayt][id], [id^="line-"]')
      let cur: string | undefined
      for (const el of marks) { if (el.getBoundingClientRect().top < window.innerHeight * 0.4) cur = el.id; else break }
      anchor = cur
      dirty = true
    }
    const save = () => {
      // a glance is not a visit
      if (!dirty && Date.now() - started < 4000) return
      dirty = false
      const store = progressStore()
      store.set<ReadingState>('reading', recordVisit(store.get('reading', EMPTY_READING), { path: pathname, title: title || pathname, kind, at: Date.now(), pct, anchor }))
    }
    const onScroll = () => { measure(); window.clearTimeout(timer); timer = window.setTimeout(save, 1200) }
    const first = window.setTimeout(() => { measure(); save() }, 4000)
    const onHide = () => { if (document.visibilityState === 'hidden') save() }
    window.addEventListener('scroll', onScroll, { passive: true })
    document.addEventListener('visibilitychange', onHide)
    window.addEventListener('pagehide', save)
    return () => {
      window.clearTimeout(first); window.clearTimeout(timer)
      window.removeEventListener('scroll', onScroll)
      document.removeEventListener('visibilitychange', onHide)
      window.removeEventListener('pagehide', save)
      if (Date.now() - started >= 4000) save()
    }
  }, [pathname])
  return null
}
