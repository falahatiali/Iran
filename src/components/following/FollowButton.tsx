/* «دنبال کردن» on a ruler, dynasty, event, place or province page. Works signed out (kept in this browser) and joins
 * the account on sign-in; the followed entry's anniversaries are on /following. */
import { useState } from 'react'
import { followKey, type FollowKind } from '../../lib/following/keys'
import { useSession } from '../comments/session'
import { toggleFollow } from './sync'
import { trackEvent } from '../../lib/metrics'
import { useIsFollowing } from './useFollows'
import './following.css'

export function FollowButton({ kind, slug, name }: { kind: FollowKind; slug: string; name: string }) {
  const key = followKey(kind, slug)
  const on = useIsFollowing(key)
  const { me } = useSession()
  const [hint, setHint] = useState<'local' | 'account' | 'failed' | null>(null)
  async function click() {
    const next = !on
    const ok = await toggleFollow(key, next)
    setHint(!ok ? 'failed' : next ? (me ? 'account' : 'local') : null)
    if (ok && next) trackEvent('follow_add', { kind })
  }
  return (
    <span className="fw-follow" data-testid="follow-button">
      <button type="button" className={`fw-follow-btn ${on ? 'is-on' : ''}`} aria-pressed={on} onClick={() => void click()}
        aria-label={on ? `دیگر دنبال نکن: ${name}` : `دنبال کردن ${name}`}>
        <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          {on ? <path d="M5 12.5l4.5 4.5L19 7.5" /> : <><rect x="3.5" y="5" width="17" height="15" rx="2.5" /><path d="M3.5 10h17M8 3v4M16 3v4M12 13v4M10 15h4" /></>}
        </svg>
        <span>{on ? 'دنبال می‌کنید' : 'دنبال کردن'}</span>
      </button>
      {hint === 'local' && <span className="fw-follow-hint" role="status">در همین مرورگر نگه داشته شد. سالگردهایش را در <a href="/following">دنبال‌شده‌ها</a> ببینید یا به تقویمتان بیفزایید.</span>}
      {hint === 'account' && <span className="fw-follow-hint" role="status">در حسابتان نگه داشته شد. <a href="/following">دیدن سالگردها</a></span>}
      {hint === 'failed' && <span className="fw-follow-hint" role="status">اکنون نشد؛ کمی بعد دوباره بزنید.</span>}
    </span>
  )
}
