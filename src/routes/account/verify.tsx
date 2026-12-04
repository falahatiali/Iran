import { createFileRoute, Link } from '@tanstack/react-router'
import { useEffect, useRef, useState } from 'react'
import { confirmEmail } from '../../server/accountsApi'
import { mutate } from '../../components/comments/call'
import { broadcastAuth, drafts, pendingRegistration, setSession } from '../../components/comments/session'
import { errorText, strings } from '../../components/comments/strings'
import { AuthCard, accountHead, takeToken } from '../../components/account/AuthCard'
import { fa as A } from '../../components/account/strings'

export const Route = createFileRoute('/account/verify')({
  head: () => accountHead('تأیید ایمیل', 'تأیید ایمیل حساب تاریخ ایران.', '/account/verify'),
  component: VerifyPage,
})

function VerifyPage() {
  const [state, setState] = useState<'working' | 'ok' | 'used' | 'bad'>('working')
  const [msg, setMsg] = useState('')
  const [draftPath, setDraftPath] = useState<string | null>(null)
  const once = useRef(false)
  useEffect(() => {
    if (once.current) return
    once.current = true
    const token = takeToken()
    if (!token) { setState('bad'); return }
    void mutate(confirmEmail, { token }).then((r) => {
      if (r.ok) {
        pendingRegistration.set(null)
        setSession({ me: r.me }); broadcastAuth()
        const d = drafts.get()
        setDraftPath(d?.resume ? d.path : null)
        setState('ok')
        return
      }
      setMsg(errorText(strings('fa'), 'fa', r))
      setState(r.error === 'token_used' ? 'used' : 'bad')
    })
  }, [])
  return (
    <AuthCard title={A.verifyTitle}>
      <div className="ih-c-auth ih-a-sent" role="status" aria-live="polite">
        {state === 'working' && <><div className="ih-a-envelope" aria-hidden="true">✉</div><p className="ih-c-muted">{A.verifying}</p></>}
        {state === 'ok' && <>
          <div className="ih-a-envelope" aria-hidden="true">✓</div>
          <p className="text-lg font-bold">{A.verified}</p>
          {draftPath && <a href={draftPath} className="ih-c-btn ih-c-btn-primary">{A.backToDraft}</a>}
          <Link to="/me" className={draftPath ? 'ih-c-btn' : 'ih-c-btn ih-c-btn-primary'}>{A.goPanel}</Link>
        </>}
        {state === 'used' && <><p className="ih-c-muted">{A.usedLink}</p><Link to="/account/login" className="ih-c-btn ih-c-btn-primary">{A.login}</Link></>}
        {state === 'bad' && <><p className="ih-c-error">{msg || A.badLink}</p><Link to="/account/register" className="ih-c-btn ih-c-btn-primary">{A.newLink}</Link></>}
      </div>
    </AuthCard>
  )
}
