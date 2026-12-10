/* /remind/confirm and /remind/stop: the two links a subscriber gets. The page acts from its own script after it
 * loads (a POST with the CSRF token), so a mail scanner that only fetches the link confirms or cancels nothing. */
import { useEffect, useState } from 'react'
import { confirmReminder, stopReminder } from '../../server/retentionApi'
import type { ReminderKind } from '../../lib/retention/remind'
import { MONTHS } from '../../data/festivals/calendar'
import { fa } from '../../lib/format'
import { mutate } from '../comments/call'
import { BirthdayHero } from '../birthday/BirthdayHero'
import '../birthday/birthday.css'
import './retention.css'

const NAME: Record<ReminderKind, string> = { birthday: 'یادآوری تولد', daily: '«امروز در تاریخ ایران»', anniversary: 'یادآوری سالگردها' }
const FAIL: Record<string, string> = {
  invalid_token: 'این پیوند درست نیست؛ شاید کامل کپی نشده باشد. پیوند را از خود نامه باز کن.',
  expired: 'این پیوند تأیید کهنه شده است. از همان صفحه دوباره درخواست بده.',
  not_found: 'یادآوری‌ها اکنون خاموش‌اند.',
}

type State = { step: 'busy' } | { step: 'done'; title: string; text: string; stop?: string } | { step: 'failed'; text: string }

export function ReminderLinkPage({ action, token }: { action: 'confirm' | 'stop'; token: string | undefined }) {
  const [state, setState] = useState<State>({ step: 'busy' })
  useEffect(() => {
    let live = true
    const run = async (): Promise<State> => {
      if (!token) return { step: 'failed', text: FAIL.invalid_token }
      if (action === 'confirm') {
        const r = await mutate(confirmReminder, { t: token })
        if (!r.ok) return { step: 'failed', text: FAIL[r.error] ?? 'کار انجام نشد؛ کمی بعد دوباره امتحان کن.' }
        const when = r.kind === 'birthday' && r.m && r.d ? `هر سال در ${fa(r.d)} ${MONTHS[r.m - 1]}` : 'هر روز'
        return { step: 'done', title: `${NAME[r.kind]} روشن شد`, text: `از این پس ${when} برایت می‌فرستیم. هر نامه پیوند لغو یک‌کلیکی دارد.`, stop: r.unsubscribe }
      }
      const r = await mutate(stopReminder, { t: token })
      if (!r.ok) return { step: 'failed', text: FAIL[r.error] ?? 'کار انجام نشد؛ کمی بعد دوباره امتحان کن.' }
      return { step: 'done', title: `${NAME[r.kind]} لغو شد`, text: r.removed ? 'دیگر چیزی برایت نمی‌فرستیم و نشانی‌ات پاک شد.' : 'این یادآوری پیش‌تر لغو شده بود؛ چیزی از تو نزد ما نمانده است.' }
    }
    run().then((s) => { if (live) setState(s) }).catch(() => { if (live) setState({ step: 'failed', text: 'ارتباط برقرار نشد؛ صفحه را دوباره باز کن.' }) })
    return () => { live = false }
  }, [action, token])

  return (
    <div className="bd-root">
      <div className="bd-sky" aria-hidden="true" />
      <BirthdayHero title={action === 'confirm' ? 'تأیید یادآوری' : 'لغو یادآوری'} lead="بدون حساب کاربری؛ فقط با همین پیوند." />
      <section className="bd-card rt-remind-page" aria-live="polite" data-testid="reminder-link">
        {state.step === 'busy' && <p className="bd-text">یک لحظه…</p>}
        {state.step === 'done' && (
          <>
            <h2 className="bd-h3">{state.title}</h2>
            <p className="bd-text">{state.text}</p>
            {state.stop && <p className="rt-note">پشیمان شدی؟ <a href={state.stop}>لغو</a></p>}
          </>
        )}
        {state.step === 'failed' && <p className="bd-error" role="alert">{state.text}</p>}
        <div className="rt-actions"><a className="bd-btn" href="/today">امروز در تاریخ ایران</a><a className="bd-btn" href="/birthday">تولد تو در تاریخ ایران</a></div>
      </section>
    </div>
  )
}
