/* Earns the passport's stamps as the reader reads. Renders only the notices.
 *  - On a page that earns a stamp (lib/passport/stamps.ts stampForPath), it counts the seconds the tab is in front
 *    and the furthest part of the page seen; once both pass the page's rule, the stamp is added.
 *  - Once per page load, stamps already earned before the passport existed (reading progress, the quiz record)
 *    are added quietly.
 *  - It joins the passport with the account while signed in (./sync). */
import { InviteClaim } from '../invite/InviteClaim'
import { useRouterState } from '@tanstack/react-router'
import { useEffect } from 'react'
import { isEngaged, stampForPath } from '../../lib/passport/stamps'
import { hasStamp } from '../../lib/passport/state'
import { passportStore } from '../../lib/passport/store'
import { stampsFromHistory } from '../../lib/passport/backfill'
import { EMPTY_READING, type ReadingState } from '../../lib/progress/reading'
import { progressStore } from '../../lib/progress/store'
import { EMPTY_QUIZ, QUIZ_STORE_KEY, parseQuizState } from '../../lib/retention/quiz'
import { isoDate, tehranToday } from '../../lib/daily/calendar'
import { installPassportSync } from './sync'
import { PassportToasts } from './PassportToasts'
import { JoinPrompt } from '../join/JoinPrompt'
import './passport.css'

const TICK = 1000
const SUFFIX = / \| تاریخ ایران$/

function backfill() {
  try {
    let quiz = EMPTY_QUIZ
    try { quiz = parseQuizState(localStorage.getItem(QUIZ_STORE_KEY)) } catch { /* storage denied */ }
    const reading = progressStore().get<ReadingState>('reading', EMPTY_READING)
    passportStore.earn(stampsFromHistory(reading, quiz, isoDate(tehranToday())))
  } catch { /* a passport that cannot be read is simply empty */ }
}

export function PassportTracker() {
  const pathname = useRouterState({ select: (s) => s.location.pathname })
  useEffect(() => { backfill(); installPassportSync() }, [])
  useEffect(() => {
    const rule = stampForPath(pathname)
    if (!rule || hasStamp(passportStore.read(), rule.id)) return
    let activeMs = 0
    let depth = 0
    const seen = () => {
      const h = document.documentElement.scrollHeight
      depth = Math.max(depth, h > 0 ? Math.min(1, (window.scrollY + window.innerHeight) / h) : 1)
    }
    const timer = window.setInterval(() => {
      if (document.visibilityState !== 'visible') return
      activeMs += TICK
      seen()
      if (!isEngaged(rule, { activeMs, depth })) return
      window.clearInterval(timer)
      window.removeEventListener('scroll', seen)
      const r = passportStore.earn([rule.id])
      const title = document.title.replace(SUFFIX, '').trim()
      // the badges and catalog code loads only when a stamp is earned, not with every page
      void import('./announce').then((m) => m.announce(r, title)).catch(() => {})
    }, TICK)
    window.addEventListener('scroll', seen, { passive: true })
    return () => { window.clearInterval(timer); window.removeEventListener('scroll', seen) }
  }, [pathname])
  return <><PassportToasts /><JoinPrompt /><InviteClaim /></>
}
