import { useRouterState } from '@tanstack/react-router'
import { useEffect } from 'react'
import { logLeave, logView } from '../../server/journeyApi'
import { CONSENT_STORE_KEY, deviceOf, MAX_PAGE_MS, newVisitId, nextStep, optedOut, READER_IDLE, skipPath, VISIT_KEY, type Visit } from '../../lib/journeyClient'
import type { LeavePing } from '../../lib/journeyTypes'
import { sessionState, subscribeSession } from '../comments/session'

const SUFFIX = / \| تاریخ ایران$/
const TICK = 5000

function readVisit(): Visit | null {
  try { const v = sessionStorage.getItem(VISIT_KEY); return v ? (JSON.parse(v) as Visit) : null } catch { return null }
}
function writeVisit(v: Visit | null) {
  try { if (v) sessionStorage.setItem(VISIT_KEY, JSON.stringify(v)); else sessionStorage.removeItem(VISIT_KEY) } catch { /* private mode */ }
}
const off = () => {
  try { return optedOut(navigator as Navigator & { globalPrivacyControl?: boolean }, localStorage.getItem(CONSENT_STORE_KEY)) } catch { return true }
}
/** the page that was just left, handed to the next page's ping (one request instead of two) */
let pendingEnd: LeavePing | null = null

/** «مسیر خواننده»: tells the site's own server which page opened, and on leaving how long it was read and how far.
 * One small request per page. Renders nothing. Sends nothing for a visitor who asked not to be followed. */
export function JourneyTracker() {
  const pathname = useRouterState({ select: (s) => s.location.pathname })

  // signing out ends the visit: the next pages belong to nobody
  useEffect(() => {
    let had = !!sessionState().me
    return subscribeSession(() => { const has = !!sessionState().me; if (had && !has) writeVisit(null); had = has })
  }, [])

  useEffect(() => {
    if (off()) { pendingEnd = null; return }
    const now = Date.now()
    const skip = skipPath(pathname)
    const step = nextStep(readVisit(), now, () => newVisitId((b) => { crypto.getRandomValues(b as Uint8Array<ArrayBuffer>) }))
    const end = pendingEnd
    pendingEnd = null
    if (skip) {
      // not logged, but the page before it still gets its ending
      const v = readVisit()
      if (end && v) void logLeave({ data: { v: v.id, ...end, p: v.prev ?? undefined } }).catch(() => {})
      return
    }
    const { visit, seq } = step
    writeVisit({ ...visit, prev: pathname })
    let ref: string | undefined
    if (seq === 0) { try { const h = document.referrer ? new URL(document.referrer).host : ''; if (h && h !== location.host) ref = h } catch { /* not a URL */ } }
    // the visit's own facts ride on every page (a few bytes), so a lost first ping does not lose them
    let zone: string | undefined, utm: { s?: string; m?: string; c?: string } | undefined
    try { zone = Intl.DateTimeFormat().resolvedOptions().timeZone } catch { /* old browser */ }
    if (seq === 0) {
      try {
        const q = new URLSearchParams(location.search)
        const s = q.get('utm_source') ?? undefined, m = q.get('utm_medium') ?? undefined, c = q.get('utm_campaign') ?? undefined
        if (s || m || c) utm = { s: s?.slice(0, 60), m: m?.slice(0, 60), c: c?.slice(0, 60) }
      } catch { /* no query */ }
    }
    void logView({ data: {
      v: visit.id, n: seq, p: pathname, r: step.prev ?? undefined, h: ref, d: deviceOf(window.innerWidth), e: end && seq > 0 ? end : undefined,
      z: zone, l: navigator.language || undefined, s: `${window.screen.width}x${window.screen.height}`, tc: navigator.maxTouchPoints > 0 || undefined, u: utm,
    } }).catch(() => {})

    let ms = 0, scroll = 0, lastActive = now, lastTick = now, title = '', sent = -1
    const measure = () => {
      const h = document.documentElement.scrollHeight
      scroll = Math.max(scroll, h > 0 ? Math.min(100, Math.round(((window.scrollY + window.innerHeight) / h) * 100)) : 100)
    }
    const active = () => { lastActive = Date.now() }
    const onScroll = () => { active(); measure() }
    const tick = window.setInterval(() => {
      if (document.visibilityState === 'visible' && Date.now() - lastActive < READER_IDLE) ms = Math.min(MAX_PAGE_MS, ms + TICK)
      lastTick = Date.now()
      title = document.title.replace(SUFFIX, '').trim() || title
      const v = readVisit()
      if (v && v.id === visit.id) writeVisit({ ...v, at: Date.now() })
    }, TICK)
    const first = window.setTimeout(() => { measure(); title = document.title.replace(SUFFIX, '').trim() }, 400)
    // the seconds since the last tick count too, when the reader was here for them
    const soFar = () => (document.visibilityState === 'visible' && Date.now() - lastActive < READER_IDLE ? Math.min(MAX_PAGE_MS, ms + Math.min(TICK, Math.max(0, Date.now() - lastTick))) : ms)
    const ending = (): LeavePing => ({ n: seq, ms: soFar(), sc: scroll, t: title || undefined })
    // the tab is hidden or closed: say so now (keepalive lets the request outlive the page)
    const leave = () => {
      const at = soFar()
      if (at === sent) return
      sent = at
      void logLeave({ data: { v: visit.id, ...ending(), p: pathname }, fetch: (url: RequestInfo | URL, init?: RequestInit) => fetch(url, { ...init, keepalive: true }) } as Parameters<typeof logLeave>[0]).catch(() => {})
    }
    const onHide = () => { if (document.visibilityState === 'hidden') leave() }
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('pointerdown', active, { passive: true })
    window.addEventListener('keydown', active, { passive: true })
    window.addEventListener('pointermove', active, { passive: true })
    document.addEventListener('visibilitychange', onHide)
    window.addEventListener('pagehide', leave)
    return () => {
      window.clearInterval(tick); window.clearTimeout(first)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('pointerdown', active)
      window.removeEventListener('keydown', active)
      window.removeEventListener('pointermove', active)
      document.removeEventListener('visibilitychange', onHide)
      window.removeEventListener('pagehide', leave)
      // moving to another page of the site: the ending rides on that page's ping
      measure(); pendingEnd = ending()
    }
  }, [pathname])
  return null
}
