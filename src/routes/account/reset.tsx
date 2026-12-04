import { createFileRoute, Link, useNavigate } from '@tanstack/react-router'
import { useEffect, useId, useState } from 'react'
import { resetPassword } from '../../server/passwordApi'
import { mutate } from '../../components/comments/call'
import { broadcastAuth, setSession } from '../../components/comments/session'
import { errorText, strings } from '../../components/comments/strings'
import { passwordStrength } from '../../components/comments/AuthForm'
import { AuthCard, accountHead, takeToken } from '../../components/account/AuthCard'
import { fa as A } from '../../components/account/strings'

export const Route = createFileRoute('/account/reset')({
  head: () => accountHead('رمز تازه', 'ساختن رمز عبور تازه برای حساب تاریخ ایران.', '/account/reset'),
  component: ResetPage,
})

function ResetPage() {
  const t = strings('fa')
  const navigate = useNavigate()
  const [token, setToken] = useState('')
  const [pw, setPw] = useState('')
  const [pw2, setPw2] = useState('')
  const [err, setErr] = useState('')
  const [dead, setDead] = useState(false)
  const [busy, setBusy] = useState(false)
  const ids = { a: useId(), b: useId() }
  useEffect(() => { const k = takeToken(); setToken(k); if (!k) setDead(true) }, [])
  async function submit(e: React.FormEvent) {
    e.preventDefault()
    if (pw !== pw2) { setErr(A.mismatch); return }
    setBusy(true); setErr('')
    const r = await mutate(resetPassword, { token, password: pw })
    setBusy(false)
    if (!r.ok) {
      setErr(errorText(t, 'fa', r))
      if (r.error === 'expired' || r.error === 'token_used' || r.error === 'invalid_token') setDead(true)
      return
    }
    setSession({ me: r.me }); broadcastAuth()
    void navigate({ to: '/me', replace: true })
  }
  const score = passwordStrength(pw)
  return (
    <AuthCard title={A.resetTitle} lede={dead ? undefined : A.resetLede} foot={<Link to="/account/login" className="ih-c-link">{A.backToLogin}</Link>}>
      {dead ? (
        <div className="ih-c-auth" role="alert">
          <p className="ih-c-error">{err || A.badLink}</p>
          <Link to="/account/forgot" className="ih-c-btn ih-c-btn-primary">{A.newLink}</Link>
        </div>
      ) : (
        <form className="ih-c-auth" onSubmit={submit}>
          <input type="email" autoComplete="username" hidden readOnly value="" />
          <label htmlFor={ids.a} className="ih-c-label">{A.newPassword}</label>
          <input id={ids.a} className="ih-c-input" type="password" dir="ltr" required minLength={8} maxLength={200} autoComplete="new-password" value={pw} onChange={(e) => setPw(e.target.value)} />
          <div className="ih-a-meter" data-score={score}><span className="ih-a-meter-bar"><i style={{ inlineSize: `${(score / 4) * 100}%` }} /></span><span className="ih-c-small ih-c-muted">{pw ? A.strength[score] : A.passwordHint}</span></div>
          <label htmlFor={ids.b} className="ih-c-label">{A.repeatPassword}</label>
          <input id={ids.b} className="ih-c-input" type="password" dir="ltr" required minLength={8} maxLength={200} autoComplete="new-password" value={pw2} onChange={(e) => setPw2(e.target.value)} />
          {err && <p className="ih-c-error" role="alert">{err}</p>}
          <button type="submit" className="ih-c-btn ih-c-btn-primary ih-a-submit" disabled={busy || !token}>{busy ? A.signingIn : A.saveAndLogin}</button>
        </form>
      )}
    </AuthCard>
  )
}
