/* «یادآوری تولد» (yearly, on the reader's birthday) and «امروز در تاریخ ایران» (daily): opt-in only, and never a
 * site account. On the web: an email with a confirm link, or a door into the Mini App. Inside the Mini App: a switch,
 * after Telegram asks the user to let the bot write. Hidden entirely when the server has no channel on, and on any
 * failure to ask. */
import { useEffect, useState } from 'react'
import { getReminderOptions, getTelegramReminders, requestReminder, setTelegramReminder } from '../../server/retentionApi'
import type { ReminderOptions, TelegramReminders } from '../../lib/retention/remind'
import { keyOf } from '../../lib/birthday/date'
import { miniAppLink } from '../../lib/telegram/startParam'
import { supports, type TelegramWebApp } from '../../lib/telegram/webapp'
import { MONTHS } from '../../data/festivals/calendar'
import { fa } from '../../lib/format'
import { trackEvent } from '../../lib/metrics'
import { mutate } from '../comments/call'
import { useMiniApp } from '../tg/MiniApp'
import { useServerRead } from './useServerRead'
import '../birthday/birthday.css'
import './retention.css'

export type ReminderFor = { kind: 'birthday'; m: number; d: number } | { kind: 'daily' }

const ERRORS: Record<string, string> = {
  invalid_email: 'این نشانی ایمیل درست به نظر نمی‌رسد.',
  too_many_requests: 'درخواست‌ها زیاد شد؛ کمی بعد دوباره امتحان کن.',
  mail_unavailable: 'فرستادن ایمیل الان ممکن نیست؛ کمی بعد دوباره امتحان کن.',
  mail_failed: 'ایمیل فرستاده نشد؛ کمی بعد دوباره امتحان کن.',
  unauthorized: 'تلگرام هویتت را تأیید نکرد؛ مینی‌اپ را دوباره باز کن.',
}
const errorOf = (code: string | undefined) => ERRORS[code ?? ''] ?? 'کار انجام نشد؛ کمی بعد دوباره امتحان کن.'
const dayName = (m: number, d: number) => `${fa(d)} ${MONTHS[m - 1]}`

const COPY = {
  birthday: { kicker: 'هر سال، روز تولدت', title: 'یادآوری تولد', text: (r: ReminderFor) => `هر سال در ${r.kind === 'birthday' ? dayName(r.m, r.d) : 'زادروزت'} برگ تاریخ همان روز را برایت می‌فرستیم: رویدادهای منبع‌دار، هم‌زادروزها و جشن‌ها. هر پیام پیوند لغو یک‌کلیکی دارد.` },
  daily: { kicker: 'هر روز، یک برگ', title: 'امروز در تاریخ ایران', text: () => 'هر روز یک رویداد منبع‌دار از تاریخ ایران در همان روز سال، با منبعش. هر پیام پیوند لغو یک‌کلیکی دارد.' },
} as const

export function ReminderCard(props: ReminderFor) {
  const options = useServerRead(() => getReminderOptions(), [])
  const { wa } = useMiniApp()
  if (!options || (!options.email && !options.telegram)) return null
  const copy = COPY[props.kind]
  return (
    <section className="bd-card rt-remind" aria-label={copy.title} data-testid={`reminder-${props.kind}`}>
      <p className="bd-kicker">{copy.kicker}</p>
      <h3 className="bd-h3">{copy.title}</h3>
      <p className="bd-text">{copy.text(props)}</p>
      {wa ? (options.telegram ? <TelegramSwitch wa={wa} target={props} /> : null) : <WebForm options={options} target={props} />}
    </section>
  )
}

function WebForm({ options, target }: { options: ReminderOptions; target: ReminderFor }) {
  const [email, setEmail] = useState('')
  const [state, setState] = useState<{ step: 'idle' | 'busy' | 'sent' } | { step: 'error'; text: string }>({ step: 'idle' })
  const telegram = options.telegram && options.miniApp
    ? miniAppLink(options.miniApp, target.kind === 'birthday' ? { kind: 'birthday', day: keyOf(target) } : { kind: 'home' })
    : null

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    setState({ step: 'busy' })
    const r = await mutate(requestReminder, { ...target, email })
    setState(r.ok ? { step: 'sent' } : { step: 'error', text: errorOf(r.error) })
    if (r.ok) trackEvent('reminder_subscribe', { channel: 'email', kind: target.kind })
  }

  if (state.step === 'sent') {
    return <p className="rt-remind-done" role="status">نامهٔ تأیید را به {email} فرستادیم. تا روی پیوند آن نزنی، چیزی ثبت نمی‌شود و نشانی‌ات جایی نمی‌ماند.</p>
  }
  return (
    <>
      {options.email && (
        <form className="rt-remind-form" onSubmit={submit} noValidate>
          <label className="sr-only" htmlFor={`rt-email-${target.kind}`}>ایمیل</label>
          <input id={`rt-email-${target.kind}`} className="rt-input" type="email" dir="ltr" autoComplete="email" inputMode="email" required
            placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} />
          <button type="submit" className="bd-btn is-primary" disabled={state.step === 'busy' || !email.trim()}>{state.step === 'busy' ? 'در حال فرستادن…' : 'با ایمیل'}</button>
        </form>
      )}
      {state.step === 'error' && <p className="bd-error" role="alert">{state.text}</p>}
      {telegram && <div className="rt-actions"><a className="bd-btn" href={telegram} target="_blank" rel="noopener noreferrer">{options.email ? 'یا در تلگرام' : 'در تلگرام'}</a></div>}
      {options.email && <p className="rt-note">فقط ایمیلت و {target.kind === 'birthday' ? 'روز و ماه تولدت' : 'همین خواسته'} نگه داشته می‌شود، آن هم پس از تأیید. حساب کاربری لازم نیست.</p>}
    </>
  )
}

/** Telegram 6.9+ asks the user; older clients (and a bot the user already started) simply go ahead. */
function askWriteAccess(wa: TelegramWebApp): Promise<boolean> {
  if (typeof wa.requestWriteAccess !== 'function' || !supports(wa, '6.9')) return Promise.resolve(true)
  return new Promise((resolve) => {
    try { wa.requestWriteAccess!((granted) => resolve(granted)) } catch { resolve(false) }
  })
}

function TelegramSwitch({ wa, target }: { wa: TelegramWebApp; target: ReminderFor }) {
  const [mine, setMine] = useState<TelegramReminders | null>(null)
  const [busy, setBusy] = useState(false)
  const [note, setNote] = useState('')
  useEffect(() => {
    let live = true
    getTelegramReminders({ data: { initData: wa.initData } })
      .then((r) => { if (live) { if (r.ok) setMine(r); else setNote(errorOf(r.error)) } })
      .catch(() => undefined)
    return () => { live = false }
  }, [wa])
  if (!mine) return note ? <p className="rt-note" role="status">{note}</p> : null

  const other = target.kind === 'birthday' && mine.birthday && (mine.birthday.m !== target.m || mine.birthday.d !== target.d) ? mine.birthday : null
  const on = target.kind === 'daily' ? mine.daily : !!mine.birthday && !other

  async function toggle(next: boolean) {
    setBusy(true); setNote('')
    try {
      if (next && !(await askWriteAccess(wa))) { setNote('بدون اجازهٔ پیام، ربات نمی‌تواند برایت بفرستد.'); return }
      const r = await setTelegramReminder({ data: { initData: wa.initData, ...target, on: next } })
      if (r.ok) { setMine(r); if (next) trackEvent('reminder_subscribe', { channel: 'telegram', kind: target.kind }) } else setNote(errorOf(r.error))
    } catch { setNote(errorOf(undefined)) } finally { setBusy(false) }
  }

  return (
    <>
      {other && target.kind === 'birthday' && (
        <p className="rt-note">یادآوری تو اکنون برای {dayName(other.m, other.d)} است؛ روشن کردنش اینجا آن را به {dayName(target.m, target.d)} می‌برد.</p>
      )}
      <div className="rt-actions">
        <button type="button" className={`bd-btn${on ? '' : ' is-primary'}`} aria-pressed={on} disabled={busy} onClick={() => void toggle(!on)}>
          {on ? 'روشن است · خاموشش کن' : 'در همین تلگرام برایم بفرست'}
        </button>
      </div>
      {note && <p className="bd-error" role="alert">{note}</p>}
    </>
  )
}
