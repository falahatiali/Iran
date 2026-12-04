import { createFileRoute, Link, useNavigate } from '@tanstack/react-router'
import { useEffect } from 'react'
import { AuthForm } from '../../components/comments/AuthForm'
import { useSession } from '../../components/comments/session'
import { AuthCard, accountHead, safeNext } from '../../components/account/AuthCard'
import { fa as A } from '../../components/account/strings'

export const Route = createFileRoute('/account/login')({
  validateSearch: (s: Record<string, unknown>): { next?: string } => ({ next: safeNext(s.next) }),
  head: () => accountHead('ورود', 'ورود به حساب تاریخ ایران.', '/account/login'),
  component: LoginPage,
})

function LoginPage() {
  const { next } = Route.useSearch()
  const navigate = useNavigate()
  const { me, loaded } = useSession()
  useEffect(() => { if (loaded && me) void navigate({ to: next ?? '/me', replace: true }) }, [loaded, me, next, navigate])
  return (
    <AuthCard title={A.loginTitle} lede={A.loginLede}
      foot={<>{A.noAccount} <Link to="/account/register" search={{ next }} className="ih-c-link">{A.createAccount}</Link></>}>
      <AuthForm locale="fa" initial="login" headless />
    </AuthCard>
  )
}
