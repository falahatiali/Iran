/* «یادآوری سالگردها» on /following: an email on the day a followed entry's anniversary comes round. It belongs to a
 * site account (the sender reads the followed list the account keeps), so a reader who is signed out is invited to
 * sign in; nothing shows when this server sends no email. */
import { useEffect, useState } from 'react'
import type { AnniversaryReminderState } from '../../lib/retention/remind'
import { getAnniversaryReminder, setAnniversaryReminder } from '../../server/followingApi'
import { mutate } from '../comments/call'
import { useSession } from '../comments/session'

export function AnniversaryReminder() {
  const { me } = useSession()
  const [state, setState] = useState<AnniversaryReminderState | null>(null)
  const [busy, setBusy] = useState(false)
  const [failed, setFailed] = useState(false)
  const signedIn = !!me
  useEffect(() => {
    let live = true
    getAnniversaryReminder().then((r) => { if (live) setState(r.ok ? { available: r.available, signedIn: r.signedIn, on: r.on, noEmail: r.noEmail } : null) }).catch(() => { if (live) setState(null) })
    return () => { live = false }
  }, [signedIn])
  if (!state?.available) return null
  async function toggle(on: boolean) {
    setBusy(true)
    setFailed(false)
    const r = await mutate(setAnniversaryReminder, { on })
    if (r.ok) setState({ available: r.available, signedIn: r.signedIn, on: r.on })
    else setFailed(true)
    setBusy(false)
  }
  return (
    <section className="fw-card" aria-labelledby="fw-remind" data-testid="anniversary-reminder">
      <h2 id="fw-remind" className="fw-h2">یادآوری با نامه</h2>
      {!state.signedIn ? (
        <>
          <p className="fw-text">با حساب کاربری، در روز هر سالگرد از آنچه دنبال می‌کنید نامه‌ای کوتاه با تاریخ و منبعش برایتان می‌فرستیم. هر نامه پیوند لغو یک‌کلیکی دارد.</p>
          <div className="fw-actions">
            <a className="fw-btn is-primary" href="/account/login?next=%2Ffollowing">ورود</a>
            <a className="fw-btn" href="/account/register?next=%2Ffollowing">ثبت‌نام</a>
          </div>
        </>
      ) : state.noEmail ? (
        <>
          <p className="fw-text" data-testid="anniversary-reminder-no-email">برای یادآوری با نامه، حسابتان یک ایمیل لازم دارد. آن را هر وقت خواستید در تنظیمات حساب بیفزایید؛ بقیهٔ سایت بی‌ایمیل هم کار می‌کند.</p>
          <div className="fw-actions"><a className="fw-btn is-primary" href="/me?tab=settings">افزودن ایمیل</a></div>
        </>
      ) : (
        <>
          <p className="fw-text">{state.on
            ? 'روشن است: در روز هر سالگرد از آنچه دنبال می‌کنید، نامه‌ای به نشانی حسابتان می‌آید. روزی که سالگردی نباشد، نامه‌ای نمی‌آید.'
            : 'در روز هر سالگرد از آنچه دنبال می‌کنید، نامه‌ای کوتاه با تاریخ و منبعش به نشانی حسابتان بفرستیم؟ روزی که سالگردی نباشد، نامه‌ای نمی‌آید.'}</p>
          <div className="fw-actions">
            <button type="button" className={`fw-btn ${state.on ? '' : 'is-primary'}`} disabled={busy} aria-pressed={state.on}
              data-testid="anniversary-reminder-toggle" onClick={() => void toggle(!state.on)}>
              {state.on ? 'خاموش کردن یادآوری' : 'روشن کردن یادآوری'}
            </button>
          </div>
          {failed && <p className="fw-text" role="status">اکنون نشد؛ کمی بعد دوباره امتحان کنید.</p>}
        </>
      )}
    </section>
  )
}
