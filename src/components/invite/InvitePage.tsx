/* The page behind a member's invitation link (lib/invite.ts). It says who invited, what an account gives, and
 * remembers the invitation in this browser, so the friend is counted whenever they sign up within the month. */
import { useEffect } from 'react'
import { INVITE_KEY, type InvitePending } from '../../lib/invite'
import { logStep } from '../../lib/featureSteps'
import { useSession } from '../comments/session'
import { useMounted } from '../join/MemberGate'
import '../join/join.css'
import './invite.css'

export function InvitePage({ memberNo, name }: { memberNo: number; name: string | null }) {
  const { me, loaded, google } = useSession()
  const mounted = useMounted()
  useEffect(() => {
    try { localStorage.setItem(INVITE_KEY, JSON.stringify({ no: memberNo, at: Date.now() } satisfies InvitePending)) } catch { /* private mode */ }
    logStep('invite', 'open')
  }, [memberNo])
  const member = mounted && loaded && !!me
  const next = encodeURIComponent('/')
  return (
    <div className="iv mx-auto max-w-3xl px-4 py-14" data-testid="invite-page" data-inviter={memberNo}>
      <p className="iv-kicker">دعوت‌نامه</p>
      <h1 className="iv-h1">{name ? `${name} تو را به «تاریخ ایران» دعوت کرده است` : 'یک دوست تو را به «تاریخ ایران» دعوت کرده است'}</h1>
      <p className="iv-lead">تاریخ ایران از ایلام تا امروز، با منبع و به زبان ساده. خواندن همهٔ متن‌ها آزاد است؛ با حساب رایگان، راهی که می‌روی برایت می‌ماند.</p>
      <ul className="iv-perks">
        <li>مُهرها، امتیاز و جایی که در خواندن مانده‌ای، روی هر گوشی با توست</li>
        <li>دفتر فال حافظ، «از راوی بپرس» و پروندهٔ هفته، یک هفته زودتر</li>
        <li>شمارهٔ عضویت خودت؛ هزار عضو نخست «بنیان‌گذار»ند</li>
      </ul>
      {member ? <p className="iv-lead" data-testid="invite-member">تو خودت عضو هستی. <a className="iv-look" href="/me">پیوند دعوت خودت را از «من» بردار.</a></p> : (
        <>
          <div className="iv-actions">
            {mounted && google && <a className="jn-btn jn-google" href={`/account/google?next=${next}`} rel="nofollow" data-testid="invite-google" onClick={() => logStep('invite', 'click', { how: 'google' })}><span>ادامه با گوگل</span></a>}
            <a className="jn-btn jn-main" href={`/account/register?next=${next}`} rel="nofollow" data-testid="invite-register" onClick={() => logStep('invite', 'click', { how: 'email' })}>ساختن حساب رایگان</a>
          </div>
          <a className="iv-look" href="/" data-testid="invite-look">اول سایت را ببینم</a>
        </>
      )}
    </div>
  )
}
