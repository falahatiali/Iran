/* «مُهرت را نگه دار»: the small card a guest sees a few seconds after earning something. One tap goes to Google
 * (when it is switched on) and comes back to the same page signed in; the other way is the sign-up page. It never
 * covers the text, never comes twice in a day, and rests a week once closed. Its three steps (`shown`, `click`,
 * `signed-in`) feed the admin's «قدم‌ها» report as the feature `join`. */
import { useEffect, useState, useSyncExternalStore } from 'react'
import { useRouterState } from '@tanstack/react-router'
import { JOIN_PENDING_KEY, JOIN_STORE_KEY, joinText, mayOffer, parseJoinMemory, parseJoinPending, type JoinPending, type JoinReason } from '../../lib/join'
import { logStep } from '../../lib/featureSteps'
import { useSession } from '../comments/session'
import { joinOffer, type JoinOffer } from './offer'
import './join.css'

/** the new stamp's own notice goes first (passport/toasts LIFETIME), then the offer */
const AFTER = 4600

const read = (k: string) => { try { return localStorage.getItem(k) } catch { return null } }
const write = (k: string, v: unknown) => { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, JSON.stringify(v)) } catch { /* private mode */ } }

export function JoinPrompt() {
  const { me, loaded, google } = useSession()
  const path = useRouterState({ select: (s) => s.location.pathname })
  const wish = useSyncExternalStore(joinOffer.subscribe, joinOffer.get, () => null)
  const [shown, setShown] = useState<JoinOffer | null>(null)

  // a reader who came back signed in after the offer closes the funnel, once
  useEffect(() => {
    if (!loaded || !me) return
    const p = parseJoinPending(read(JOIN_PENDING_KEY), Date.now())
    write(JOIN_PENDING_KEY, null)
    if (p) logStep('join', 'signed-in', { why: p.why, how: p.how })
  }, [loaded, me])

  useEffect(() => {
    if (!wish || !loaded) return
    if (me) { joinOffer.clear(); return }
    const t = window.setTimeout(() => {
      const now = Date.now()
      const memory = parseJoinMemory(read(JOIN_STORE_KEY))
      joinOffer.clear()
      if (!mayOffer(memory, now, location.pathname, false)) return
      write(JOIN_STORE_KEY, { ...memory, shownAt: now })
      setShown(wish)
      logStep('join', 'shown', { why: wish.reason })
    }, AFTER)
    return () => window.clearTimeout(t)
  }, [wish, loaded, me])

  // moving to another page puts the card away without counting as a «no»
  useEffect(() => { setShown(null) }, [path])

  if (!shown || me) return null
  const text = joinText(shown.reason, shown.title)
  const next = encodeURIComponent(path)
  const go = (how: JoinPending['how'], why: JoinReason) => {
    write(JOIN_PENDING_KEY, { why, how, at: Date.now() } satisfies JoinPending)
    logStep('join', 'click', { why, how })
  }
  const close = () => {
    write(JOIN_STORE_KEY, { shownAt: Date.now(), closedAt: Date.now() })
    logStep('join', 'close', { why: shown.reason })
    setShown(null)
  }
  return (
    <aside className="jn-dock" aria-label="نگه داشتن دستاورد با حساب" data-testid="join-prompt">
      <div className="jn-card">
        <span className="jn-seal" aria-hidden="true">
          <svg viewBox="0 0 40 40" width="40" height="40"><circle cx="20" cy="20" r="17" fill="none" stroke="currentColor" strokeWidth="2" /><circle cx="20" cy="20" r="13" fill="none" stroke="currentColor" strokeWidth="1" strokeDasharray="2 2" /><path d="M20 10l2.9 7.1L30 20l-7.1 2.9L20 30l-2.9-7.1L10 20l7.1-2.9z" fill="currentColor" /></svg>
        </span>
        <div className="jn-text">
          <b data-testid="join-head">{text.head}</b>
          <span>{text.body}</span>
        </div>
        <button type="button" className="jn-x" aria-label="بستن" onClick={close}>×</button>
        <div className="jn-actions">
          {google && (
            <a className="jn-btn jn-google" href={`/account/google?next=${next}`} rel="nofollow" data-testid="join-google" onClick={() => go('google', shown.reason)}>
              <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.8 2.4 30.3 0 24 0 14.6 0 6.5 5.4 2.6 13.2l7.9 6.1C12.4 13.6 17.7 9.5 24 9.5z" /><path fill="#4285F4" d="M46.5 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.7c-.6 3-2.3 5.5-4.8 7.2l7.5 5.8c4.4-4.1 7.1-10.1 7.1-17.5z" /><path fill="#FBBC05" d="M10.5 28.7a14.5 14.5 0 0 1 0-9.4l-7.9-6.1a24 24 0 0 0 0 21.6l7.9-6.1z" /><path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.5-5.8c-2.1 1.4-4.9 2.3-8.4 2.3-6.3 0-11.6-4.1-13.5-9.8l-7.9 6.1C6.5 42.6 14.6 48 24 48z" /></svg>
              <span>ادامه با گوگل</span>
            </a>
          )}
          <a className={`jn-btn${google ? '' : ' jn-main'}`} href={`/account/register?next=${next}`} rel="nofollow" data-testid="join-email" onClick={() => go('email', shown.reason)}>{google ? 'با ایمیل' : 'ساختن حساب'}</a>
        </div>
      </div>
    </aside>
  )
}
