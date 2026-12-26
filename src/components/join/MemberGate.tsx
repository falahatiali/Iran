/* «ویژهٔ اعضا»: the one wall of the site. `<MemberGate id="notebook">…</MemberGate>` shows its children to a member,
 * and to everyone while the door's switch is off (lib/gates.ts, /admin/gates). A guest at a closed door sees a
 * faded preview with the card over it: what is behind, what an account gives, Google in one tap (when configured)
 * and sign-up; both come back to this page. `MemberWall` is the card alone, for a door inside a dialog. The steps
 * join the `join` road of the admin's «قدم‌ها» with `why=wall-<door>`. */
import { useEffect, useState, type ReactNode } from 'react'
import { useRouterState } from '@tanstack/react-router'
import { GATES, isWalled, type GateId } from '../../lib/gates'
import { JOIN_PENDING_KEY, type JoinPending } from '../../lib/join'
import { logStep } from '../../lib/featureSteps'
import { useSession } from '../comments/session'
import './join.css'

/** false on the server and during hydration, true from the first effect on */
export function useMounted(): boolean {
  const [mounted, setMounted] = useState(false)
  useEffect(() => setMounted(true), [])
  return mounted
}

/** true only for a guest whose session is known, at a door the admin keeps closed */
export function useWalled(id: GateId): boolean {
  const { me, loaded, gates } = useSession()
  // never during hydration: the session may already be known by then, and the server's HTML has no wall in it
  const mounted = useMounted()
  return mounted && isWalled(gates, id, loaded ? !!me : null)
}

const GoogleMark = () => (
  <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.8 2.4 30.3 0 24 0 14.6 0 6.5 5.4 2.6 13.2l7.9 6.1C12.4 13.6 17.7 9.5 24 9.5z" /><path fill="#4285F4" d="M46.5 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.7c-.6 3-2.3 5.5-4.8 7.2l7.5 5.8c4.4-4.1 7.1-10.1 7.1-17.5z" /><path fill="#FBBC05" d="M10.5 28.7a14.5 14.5 0 0 1 0-9.4l-7.9-6.1a24 24 0 0 0 0 21.6l7.9-6.1z" /><path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.5-5.8c-2.1 1.4-4.9 2.3-8.4 2.3-6.3 0-11.6-4.1-13.5-9.8l-7.9 6.1C6.5 42.6 14.6 48 24 48z" /></svg>
)

export function MemberWall({ id }: { id: GateId }) {
  const { google } = useSession()
  const path = useRouterState({ select: (s) => s.location.pathname })
  const g = GATES[id]
  const why = `wall-${id}`
  useEffect(() => { logStep('join', 'shown', { why }) }, [why])
  const next = encodeURIComponent(path)
  const go = (how: JoinPending['how']) => {
    try { localStorage.setItem(JOIN_PENDING_KEY, JSON.stringify({ why, how, at: Date.now() } satisfies JoinPending)) } catch { /* private mode */ }
    logStep('join', 'click', { why, how })
  }
  return (
    <div className="mg-wall" role="group" aria-label={`ویژهٔ اعضا: ${g.label}`} data-testid="member-wall" data-gate={id}>
      <p className="mg-kicker"><svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="M7 10V7a5 5 0 0 1 10 0v3h1.5A1.5 1.5 0 0 1 20 11.5v8A1.5 1.5 0 0 1 18.5 21h-13A1.5 1.5 0 0 1 4 19.5v-8A1.5 1.5 0 0 1 5.5 10zm2 0h6V7a3 3 0 0 0-6 0z" fill="currentColor" /></svg>ویژهٔ اعضا</p>
      <h2 className="mg-title">{g.label}</h2>
      <p className="mg-pitch">{g.pitch}</p>
      <ul className="mg-perks">{g.perks.map((p) => <li key={p}>{p}</li>)}</ul>
      <div className="mg-actions">
        {google && <a className="jn-btn jn-google" href={`/account/google?next=${next}`} rel="nofollow" data-testid="wall-google" onClick={() => go('google')}><GoogleMark /><span>ادامه با گوگل</span></a>}
        <a className={`jn-btn${google ? '' : ' jn-main'}`} href={`/account/register?next=${next}`} rel="nofollow" data-testid="wall-register" onClick={() => go('email')}>ساختن حساب رایگان</a>
      </div>
      <p className="mg-have">حساب داری؟ <a href={`/account/login?next=${next}`} rel="nofollow" data-testid="wall-login">وارد شو</a></p>
    </div>
  )
}

export function MemberGate({ id, children, preview }: { id: GateId; children: ReactNode; preview?: ReactNode }) {
  const walled = useWalled(id)
  if (!walled) return <>{children}</>
  return (
    <div className="mg" data-testid="member-gate">
      <div className="mg-preview" aria-hidden="true" inert>{preview ?? children}</div>
      <MemberWall id={id} />
    </div>
  )
}
