/* One form for every way in, used on /account pages and inline under a comment:
 *  - sign in: email + password, with "forgot password" right there;
 *  - register: email + password + name → one verify link → signed in (this tab follows when the link opens elsewhere);
 *  - passwordless: an emailed 6-digit code, kept for readers who never set a password.
 * Pending code and pending registration are persisted, so reloads and trips to the mail app lose nothing. */
import { useEffect, useId, useRef, useState } from 'react'
import { getPendingStatus, loginWithPassword, requestLoginCode, verifyLoginCode } from '../../server/commentsApi'
import { registerAccount, resendVerification } from '../../server/accountsApi'
import { forgotPassword } from '../../server/passwordApi'
import type { Me } from '../../lib/commentTypes'
import { mutate } from './call'
import { broadcastAuth, pendingAuth, pendingRegistration, setSession, usePendingAuth, useSession, type PendingAuth } from './session'
import { errorText, num, strings, type Locale } from './strings'
import { fa as A } from '../account/strings'
import { TelegramLoginWidget } from './TelegramLoginWidget'
import '../account/account.css'
import { logStep } from '../../lib/featureSteps'

export type AuthMode = 'login' | 'register' | 'sent' | 'forgot' | 'forgotSent' | 'email' | 'code'

/** 0–4, shown as a bar while choosing a password: length first, then variety */
export function passwordStrength(pw: string): number {
  if (pw.length < 8) return 0
  let s = 1
  if (pw.length >= 12) s++
  if (pw.length >= 16) s++
  const kinds = [/[a-z]/, /[A-Z]/, /\d/, /[^A-Za-z0-9]/].filter((r) => r.test(pw)).length
  if (kinds >= 3) s++
  return Math.min(4, s)
}

const MAIL_APPS: [RegExp, string, string][] = [
  [/@(gmail|googlemail)\.com$/, 'Gmail', 'https://mail.google.com/mail/u/0/#search/in%3Aanywhere+newer_than%3A1h'],
  [/@(outlook|hotmail|live|msn)\.[a-z.]+$/, 'Outlook', 'https://outlook.live.com/mail/0/'],
  [/@yahoo\.[a-z.]+$/, 'Yahoo Mail', 'https://mail.yahoo.com/'],
  [/@(icloud|me|mac)\.com$/, 'iCloud Mail', 'https://www.icloud.com/mail'],
  [/@proton(mail)?\.(me|com)$/, 'Proton Mail', 'https://mail.proton.me/'],
]

const GOOGLE_ERRORS: Record<string, string> = {
  cancelled: 'ورود با گوگل نیمه‌کاره ماند. اگر خواستید دوباره امتحان کنید.',
  unverified: 'ایمیل این حساب گوگل هنوز تأیید نشده است.',
  blocked: 'این حساب مسدود است.',
  state: 'ورود با گوگل ناکام ماند. دوباره امتحان کنید.',
  failed: 'ورود با گوگل ناکام ماند. دوباره امتحان کنید.',
  off: 'ورود با گوگل فعلاً در دسترس نیست.',
}

const GITHUB_ERRORS: Record<string, string> = {
  cancelled: 'ورود با گیت‌هاب نیمه‌کاره ماند. اگر خواستید دوباره امتحان کنید.',
  unverified: 'ایمیل تأییدشده‌ای در این حساب گیت‌هاب پیدا نشد.',
  blocked: 'این حساب مسدود است.',
  state: 'ورود با گیت‌هاب ناکام ماند. دوباره امتحان کنید.',
  failed: 'ورود با گیت‌هاب ناکام ماند. دوباره امتحان کنید.',
  off: 'ورود با گیت‌هاب فعلاً در دسترس نیست.',
}

const TELEGRAM_ERRORS: Record<string, string> = {
  expired: 'مهلت تأیید ورود با تلگرام گذشت. دوباره امتحان کنید.',
  blocked: 'این حساب مسدود است.',
  failed: 'ورود با تلگرام ناکام ماند. دوباره امتحان کنید.',
  off: 'ورود با تلگرام فعلاً در دسترس نیست.',
}

/** Social sign-in buttons (Google, GitHub, Telegram). Each stays hidden until its server keys are configured. */
function SocialAuthButtons() {
  const { google, github, telegramBot } = useSession()
  if (!google && !github && !telegramBot) return null
  const next = typeof window === 'undefined' ? null : new URLSearchParams(window.location.search).get('next')
  const q = next ? `?next=${encodeURIComponent(next)}` : ''
  return (
    <>
      <div className="ih-a-social">
        {google && (
          <a className="ih-c-btn ih-a-google" href={`/account/google${q}`} rel="nofollow">
            <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.8 2.4 30.3 0 24 0 14.6 0 6.5 5.4 2.6 13.2l7.9 6.1C12.4 13.6 17.7 9.5 24 9.5z"/><path fill="#4285F4" d="M46.5 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.7c-.6 3-2.3 5.5-4.8 7.2l7.5 5.8c4.4-4.1 7.1-10.1 7.1-17.5z"/><path fill="#FBBC05" d="M10.5 28.7a14.5 14.5 0 0 1 0-9.4l-7.9-6.1a24 24 0 0 0 0 21.6l7.9-6.1z"/><path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.5-5.8c-2.1 1.4-4.9 2.3-8.4 2.3-6.3 0-11.6-4.1-13.5-9.8l-7.9 6.1C6.5 42.6 14.6 48 24 48z"/></svg>
            <span>ادامه با گوگل</span>
          </a>
        )}
        {github && (
          <a className="ih-c-btn ih-a-github" href={`/account/github${q}`} rel="nofollow">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.58.11.79-.25.79-.56 0-.28-.01-1.02-.02-2-3.2.7-3.88-1.54-3.88-1.54-.52-1.33-1.28-1.69-1.28-1.69-1.05-.71.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.7 1.26 3.36.96.1-.75.4-1.26.73-1.55-2.55-.29-5.24-1.28-5.24-5.69 0-1.26.45-2.28 1.19-3.09-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.18 1.18a11.06 11.06 0 0 1 5.79 0c2.21-1.49 3.18-1.18 3.18-1.18.63 1.59.23 2.76.11 3.05.74.81 1.19 1.83 1.19 3.09 0 4.42-2.69 5.39-5.26 5.68.42.36.79 1.07.79 2.15 0 1.55-.01 2.8-.01 3.18 0 .31.21.68.8.56A11.51 11.51 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5z"/></svg>
            <span>ورود با گیت‌هاب</span>
          </a>
        )}
        {telegramBot && (
          <TelegramLoginWidget botUsername={telegramBot} authUrl={`/account/telegram/callback${q}`} label="ورود با تلگرام" />
        )}
      </div>
      <div className="ih-a-or"><span>{A.orDivider}</span></div>
    </>
  )
}

export function AuthForm({ locale, onSignedIn, title, compact, initial = 'login', headless }: {
  locale: Locale; onSignedIn?: (me: Me) => void; title?: string; compact?: boolean; initial?: AuthMode
  /** the page around the form already carries the heading */
  headless?: boolean
}) {
  const t = strings(locale)
  const { canSignIn, me } = useSession()
  const [pending, setPending] = useState<PendingAuth | null>(() => (typeof window === 'undefined' ? null : pendingAuth.get()))
  const [mode, setMode] = useState<AuthMode>(() => {
    if (pending) return 'code'
    if (typeof window !== 'undefined' && pendingRegistration.get() && (initial === 'login' || initial === 'register')) return 'sent'
    return initial
  })
  const [email, setEmail] = useState(() => (typeof window === 'undefined' ? '' : pendingRegistration.get()?.email ?? pendingAuth.lastEmail()))
  const [password, setPassword] = useState('')
  const [name, setName] = useState('')
  const [showPw, setShowPw] = useState(false)
  const [note, setNote] = useState('')
  const [unverified, setUnverified] = useState(false)
  const [code, setCode] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [now, setNow] = useState(() => Date.now())
  const honeypot = useRef<HTMLInputElement>(null)
  const codeRef = useRef<HTMLInputElement>(null)
  const ids = { email: useId(), code: useId(), pw: useId(), err: useId(), name: useId(), meter: useId() }
  const go = (m: AuthMode) => { setMode(m); setError(''); setNote('') }

  // the verify link was opened in another tab: this one is signed in too
  useEffect(() => {
    const qs = new URLSearchParams(window.location.search)
    const g = qs.get('google')
    const gh = qs.get('github')
    const tg = qs.get('telegram')
    if (g) setError(GOOGLE_ERRORS[g] ?? GOOGLE_ERRORS.failed)
    else if (gh) setError(GITHUB_ERRORS[gh] ?? GITHUB_ERRORS.failed)
    else if (tg) setError(TELEGRAM_ERRORS[tg] ?? TELEGRAM_ERRORS.failed)
  }, [])
  useEffect(() => { if (me && mode === 'sent') { pendingRegistration.set(null); onSignedIn?.(me) } }, [me, mode, onSignedIn])
  useEffect(() => {
    if (mode !== 'sent') return
    const i = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(i)
  }, [mode])

  // another tab (or the banner) sent a code: follow it here too
  const stored = usePendingAuth()
  useEffect(() => {
    if (stored && stored.requestId !== pending?.requestId) { setPending(stored); setEmail(stored.email); setMode('code') }
  }, [stored, pending?.requestId])

  // tick for the countdowns; also re-read storage so another tab's resend shows here
  useEffect(() => {
    if (mode !== 'code') return
    const i = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(i)
  }, [mode])

  // On mount with a stored request, ask the server whether it is still usable.
  useEffect(() => {
    const p = pendingAuth.get()
    if (!p) return
    getPendingStatus({ data: { requestId: p.requestId } }).then((r) => {
      if (r.ok && r.valid) { const fresh = { ...p, expiresAt: r.expiresAt, resendAt: r.resendAt }; pendingAuth.set(fresh); setPending(fresh) }
      else if (r.ok && !r.valid) setError(t.errors.expired)
    }).catch(() => undefined)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => { if (mode === 'code') codeRef.current?.focus() }, [mode])
  // the account funnel of the admin's «قدم‌ها»: the form was shown, a form was sent, the reader got in
  useEffect(() => { logStep('account', 'open') }, [])

  async function sendCode(e?: React.FormEvent) {
    e?.preventDefault()
    setBusy(true); setError('')
    logStep('account', 'submit', { how: 'code' })
    const r = await mutate(requestLoginCode, { email, website: honeypot.current?.value ?? '' })
    setBusy(false)
    if (!r.ok) { setError(errorText(t, locale, r)); return }
    const p = { email: r.email, requestId: r.requestId, expiresAt: r.expiresAt, resendAt: r.resendAt }
    pendingAuth.set(p); setPending(p); setEmail(r.email); setCode(''); setMode('code'); setNow(Date.now())
  }

  async function finish(me: Me | null) {
    pendingAuth.set(null)
    setSession({ me })
    broadcastAuth()
    if (me) logStep('account', 'signed-in')
    if (me) onSignedIn?.(me)
  }

  async function verify(value = code) {
    if (busy || !pending) return
    setBusy(true); setError('')
    const r = await mutate(verifyLoginCode, { email: pending.email, code: value })
    setBusy(false)
    if (!r.ok) {
      setError(errorText(t, locale, r))
      if (r.error === 'expired') setCode('')
      codeRef.current?.select()
      return
    }
    await finish(r.me)
  }

  async function loginPw(e: React.FormEvent) {
    e.preventDefault()
    setBusy(true); setError('')
    logStep('account', 'submit', { how: 'password' })
    const r = await mutate(loginWithPassword, { email, password })
    setBusy(false)
    setUnverified(!r.ok && r.error === 'unverified')
    if (!r.ok) { setError(errorText(t, locale, r)); return }
    setPassword('')
    await finish(r.me)
  }

  async function register(e: React.FormEvent) {
    e.preventDefault()
    setBusy(true); setError('')
    logStep('account', 'submit', { how: 'register' })
    const r = await mutate(registerAccount, { email, password, displayName: name, website: honeypot.current?.value ?? '' })
    setBusy(false)
    if (!r.ok) { setError(errorText(t, locale, r)); return }
    setPassword('')
    pendingRegistration.set({ email: r.email, at: Date.now() })
    logStep('account', 'verify-sent')
    setEmail(r.email); setNow(Date.now()); go('sent')
  }

  async function resend() {
    setBusy(true); setError('')
    const r = await mutate(resendVerification, { email })
    setBusy(false)
    if (!r.ok) { setError(errorText(t, locale, r)); return }
    pendingRegistration.set({ email, at: Date.now() }); setNow(Date.now()); setNote(A.resent)
  }

  async function forgot(e: React.FormEvent) {
    e.preventDefault()
    setBusy(true); setError('')
    const r = await mutate(forgotPassword, { email, website: honeypot.current?.value ?? '' })
    setBusy(false)
    if (!r.ok) { setError(errorText(t, locale, r)); return }
    setEmail(r.email); go('forgotSent')
  }

  function onCodeInput(v: string) {
    const digits = v.replace(/[\u06F0-\u06F9]/g, (d) => String(d.charCodeAt(0) - 0x06f0)).replace(/[\u0660-\u0669]/g, (d) => String(d.charCodeAt(0) - 0x0660)).replace(/\D/g, '').slice(0, 6)
    setCode(digits)
    if (error) setError('')
    if (digits.length === 6) void verify(digits)
  }

  if (!canSignIn) return <p className="ih-c-note" role="status">{t.signInUnavailable}</p>

  const errorEl = error ? <p id={ids.err} className="ih-c-error" role="alert">{error}</p> : null

  if (mode === 'code' && pending) {
    const resendLeft = Math.max(0, Math.ceil((pending.resendAt - now) / 1000))
    const expLeft = Math.max(0, pending.expiresAt - now)
    const mm = `${num(Math.floor(expLeft / 60000), locale)}:${num(Math.floor((expLeft % 60000) / 1000), locale).padStart(2, locale === 'en' ? '0' : '۰')}`
    const app = MAIL_APPS.find(([re]) => re.test(pending.email))
    return (
      <form className="ih-c-auth" onSubmit={(e) => { e.preventDefault(); void verify() }} aria-describedby={error ? ids.err : undefined}>
        <h3 className="ih-c-auth-title">{t.codeTitle}</h3>
        <p className="ih-c-muted">{t.codeSentTo} <bdi dir="ltr" className="ih-c-email">{pending.email}</bdi></p>
        <label htmlFor={ids.code} className="sr-only">{t.codeLabel}</label>
        <input
          ref={codeRef} id={ids.code} className="ih-c-code" value={code} onChange={(e) => onCodeInput(e.target.value)}
          inputMode="numeric" autoComplete="one-time-code" pattern="[0-9۰-۹٠-٩ ]*" maxLength={12} dir="ltr" placeholder="••••••"
          aria-invalid={!!error} aria-describedby={error ? ids.err : undefined} disabled={busy && code.length === 6}
        />
        {errorEl}
        <button type="submit" className="ih-c-btn ih-c-btn-primary" disabled={busy || code.length !== 6}>{busy ? t.verifying : t.verify}</button>
        <p className="ih-c-muted ih-c-small">{t.codeHint}</p>
        <div className="ih-c-row">
          {expLeft > 0 && <span className="ih-c-small ih-c-muted" aria-live="off">{t.expiresIn(mm)}</span>}
          {app && <a className="ih-c-link ih-c-small" href={app[2]} target="_blank" rel="noopener noreferrer">{t.openMail(app[1])} ↗</a>}
        </div>
        <div className="ih-c-row">
          <button type="button" className="ih-c-link" disabled={resendLeft > 0 || busy} onClick={() => void sendCode()}>
            {resendLeft > 0 ? t.resendIn(num(resendLeft, locale)) : t.resend}
          </button>
          <button type="button" className="ih-c-link" onClick={() => { pendingAuth.set(null); setPending(null); setMode('email'); setError(''); setCode('') }}>{t.changeEmail}</button>
          <button type="button" className="ih-c-link" onClick={() => { pendingAuth.set(null); setPending(null); go('login'); setCode('') }}>{A.backToLogin}</button>
        </div>
        <p className="ih-c-muted ih-c-small">{t.checkSpam}</p>
      </form>
    )
  }

  const tabs = (
    <div className="ih-a-tabs" role="tablist" aria-label={A.loginTitle}>
      <button type="button" role="tab" aria-selected={mode === 'login'} className="ih-a-tab" onClick={() => go('login')}>{A.login}</button>
      <button type="button" role="tab" aria-selected={mode === 'register'} className="ih-a-tab" onClick={() => go('register')}>{A.register}</button>
    </div>
  )
  const emailField = (
    <>
      <label htmlFor={ids.email} className="ih-c-label">{t.email}</label>
      <input id={ids.email} className="ih-c-input" type="email" inputMode="email" dir="ltr" autoComplete="email" required maxLength={254}
        placeholder="name@example.com" value={email} onChange={(e) => setEmail(e.target.value)} aria-invalid={!!error} aria-describedby={error ? ids.err : undefined} />
    </>
  )
  const passwordField = (isNew: boolean) => {
    const score = passwordStrength(password)
    return (
      <>
        <div className="ih-a-labelrow">
          <label htmlFor={ids.pw} className="ih-c-label">{isNew ? A.password : t.password}</label>
          {!isNew && <button type="button" className="ih-c-link ih-c-small" onClick={() => go('forgot')}>{A.forgot}</button>}
        </div>
        <div className="ih-a-pw">
          <input id={ids.pw} className="ih-c-input" type={showPw ? 'text' : 'password'} dir="ltr" required minLength={isNew ? 8 : undefined} maxLength={200}
            autoComplete={isNew ? 'new-password' : 'current-password'} value={password} onChange={(e) => setPassword(e.target.value)}
            aria-describedby={isNew ? ids.meter : undefined} />
          <button type="button" className="ih-a-eye" onClick={() => setShowPw((v) => !v)} aria-label={showPw ? A.hide : A.show} aria-pressed={showPw}>
            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">{showPw ? <path d="M3 3l18 18M10.6 10.6a2 2 0 0 0 2.8 2.8M9.9 5.1A10 10 0 0 1 12 5c6 0 9.5 7 9.5 7a17 17 0 0 1-3.2 4.2M6.2 6.2A17 17 0 0 0 2.5 12S6 19 12 19a9.6 9.6 0 0 0 4.4-1" /> : <><path d="M2.5 12S6 5 12 5s9.5 7 9.5 7-3.5 7-9.5 7-9.5-7-9.5-7z" /><circle cx="12" cy="12" r="3" /></>}</svg>
          </button>
        </div>
        {isNew && (
          <div id={ids.meter} className="ih-a-meter" data-score={score} aria-live="polite">
            <span className="ih-a-meter-bar"><i style={{ inlineSize: `${(score / 4) * 100}%` }} /></span>
            <span className="ih-c-small ih-c-muted">{password ? A.strength[score] : A.passwordHint}</span>
          </div>
        )}
      </>
    )
  }
  const hp = <input ref={honeypot} type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="ih-c-hp" />

  if (mode === 'sent') {
    const wait = Math.max(0, Math.ceil(((pendingRegistration.get()?.at ?? 0) + 60_000 - now) / 1000))
    const app = MAIL_APPS.find(([re]) => re.test(email))
    return (
      <div className="ih-c-auth ih-a-sent" role="status">
        <div className="ih-a-envelope" aria-hidden="true">✉</div>
        <h3 className="ih-c-auth-title">{A.sentTitle}</h3>
        <p className="ih-c-muted">{A.sentLede(email)}</p>
        <p className="ih-c-small ih-c-muted">{A.sentWait}</p>
        {app && <a className="ih-c-btn ih-c-btn-primary" href={app[2]} target="_blank" rel="noopener noreferrer">{t.openMail(app[1])} ↗</a>}
        {errorEl}
        {note && <p className="ih-c-ok">{note}</p>}
        <div className="ih-c-row">
          <button type="button" className="ih-c-link" disabled={wait > 0 || busy} onClick={() => void resend()}>{wait > 0 ? A.resendIn(num(wait, locale)) : A.resend}</button>
          <button type="button" className="ih-c-link" onClick={() => { pendingRegistration.set(null); go('register') }}>{A.wrongEmail}</button>
        </div>
        <p className="ih-c-muted ih-c-small">{A.spam}</p>
      </div>
    )
  }

  if (mode === 'forgot' || mode === 'forgotSent') {
    return mode === 'forgotSent' ? (
      <div className="ih-c-auth" role="status">
        <div className="ih-a-envelope" aria-hidden="true">✉</div>
        <h3 className="ih-c-auth-title">{A.sentTitle}</h3>
        <p className="ih-c-muted">{A.forgotSent(email)}</p>
        <p className="ih-c-muted ih-c-small">{A.spam}</p>
        <button type="button" className="ih-c-link" onClick={() => go('login')}>{A.backToLogin}</button>
      </div>
    ) : (
      <form className="ih-c-auth" onSubmit={forgot} aria-describedby={error ? ids.err : undefined}>
        <h3 className="ih-c-auth-title">{A.forgotTitle}</h3>
        <p className="ih-c-muted ih-c-small">{A.forgotLede}</p>
        {emailField}{hp}
        {errorEl}
        <button type="submit" className="ih-c-btn ih-c-btn-primary" disabled={busy}>{busy ? t.sending : A.sendLink}</button>
        <button type="button" className="ih-c-link" onClick={() => go('login')}>{A.backToLogin}</button>
      </form>
    )
  }

  if (mode === 'register') {
    return (
      <form className="ih-c-auth" onSubmit={register} aria-describedby={error ? ids.err : undefined}>
        {tabs}
        <SocialAuthButtons />
        {!headless && <h3 className="ih-c-auth-title">{A.registerTitle}</h3>}
        {!compact && <p className="ih-c-muted ih-c-small">{A.registerLede}</p>}
        <label htmlFor={ids.name} className="ih-c-label">{A.name}</label>
        <input id={ids.name} className="ih-c-input" dir="auto" autoComplete="nickname" required maxLength={40} value={name} onChange={(e) => setName(e.target.value)} />
        <p className="ih-c-small ih-c-muted ih-a-hint">{A.nameHint}</p>
        {emailField}
        {passwordField(true)}
        {hp}
        {errorEl}
        <button type="submit" className="ih-c-btn ih-c-btn-primary ih-a-submit" disabled={busy}>{busy ? A.creating : A.createAccount}</button>
        <p className="ih-c-small ih-c-muted ih-a-legal">با ساختن حساب، <a className="ih-c-link" href="/about#privacy">شیوهٔ نگه‌داری داده‌ها</a> را می‌پذیرید. ایمیل شما فقط برای ورود و بازیابی به کار می‌رود.</p>
      </form>
    )
  }

  if (mode === 'login') {
    return (
      <form className="ih-c-auth" onSubmit={loginPw} aria-describedby={error ? ids.err : undefined}>
        {tabs}
        <SocialAuthButtons />
        {!headless && <h3 className="ih-c-auth-title">{title ?? A.loginTitle}</h3>}
        {emailField}
        {passwordField(false)}
        {errorEl}
        {unverified && <button type="button" className="ih-c-link ih-c-small" onClick={() => { pendingRegistration.set({ email, at: Date.now() - 60_000 }); go('sent') }}>{A.resend}</button>}
        <button type="submit" className="ih-c-btn ih-c-btn-primary ih-a-submit" disabled={busy}>{busy ? A.signingIn : t.login}</button>
        <div className="ih-a-or"><span>{A.orDivider}</span></div>
        <button type="button" className="ih-c-btn" onClick={() => go('email')}>{A.withCode}</button>
      </form>
    )
  }

  return (
    <form className="ih-c-auth" onSubmit={sendCode}>
      <h3 className="ih-c-auth-title">{A.withCode}</h3>
      {!compact && <p className="ih-c-muted ih-c-small">{t.authLede}</p>}
      {emailField}
      {/* honeypot: hidden from people and assistive tech; bots fill it */}
      {hp}
      {errorEl}
      <button type="submit" className="ih-c-btn ih-c-btn-primary" disabled={busy}>{busy ? t.sending : t.sendCode}</button>
      <button type="button" className="ih-c-link" onClick={() => go('login')}>{A.backToLogin}</button>
    </form>
  )
}
