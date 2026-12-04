import { createFileRoute, Link } from '@tanstack/react-router'
import { useEffect, useRef, useState } from 'react'
import { confirmEmailChange } from '../../server/settingsApi'
import { mutate } from '../../components/comments/call'
import { refreshSession } from '../../components/comments/session'
import { errorText, strings } from '../../components/comments/strings'
import { AuthCard, accountHead, takeToken } from '../../components/account/AuthCard'
import { fa as A } from '../../components/account/strings'

export const Route = createFileRoute('/account/confirm-email')({
  head: () => accountHead('تأیید ایمیل تازه', 'تأیید تغییر ایمیل حساب.', '/account/confirm-email'),
  component: ConfirmEmailPage,
})

function ConfirmEmailPage() {
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null)
  const once = useRef(false)
  useEffect(() => {
    if (once.current) return
    once.current = true
    const token = takeToken()
    if (!token) { setMsg({ ok: false, text: A.badLink }); return }
    void mutate(confirmEmailChange, { token }).then((r) => {
      if (r.ok) { setMsg({ ok: true, text: A.emailChanged(r.email) }); void refreshSession() }
      else setMsg({ ok: false, text: errorText(strings('fa'), 'fa', r) })
    })
  }, [])
  return (
    <AuthCard title={A.verifyTitle}>
      <div className="ih-c-auth ih-a-sent" role="status" aria-live="polite">
        {!msg ? <p className="ih-c-muted">{A.verifying}</p> : <p className={msg.ok ? 'text-lg font-bold' : 'ih-c-error'}><bdi>{msg.text}</bdi></p>}
        <Link to="/me" search={{ tab: 'settings' }} className="ih-c-btn ih-c-btn-primary">{A.goPanel}</Link>
      </div>
    </AuthCard>
  )
}
