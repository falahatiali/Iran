import { createFileRoute, Link, useNavigate } from '@tanstack/react-router'
import { useEffect } from 'react'
import { AuthForm } from '../../components/comments/AuthForm'
import { useSession } from '../../components/comments/session'
import { AuthCard, accountHead, safeNext } from '../../components/account/AuthCard'
import { fa as A } from '../../components/account/strings'

export const Route = createFileRoute('/account/register')({
  validateSearch: (s: Record<string, unknown>): { next?: string } => ({ next: safeNext(s.next) }),
  head: () => accountHead('ثبت‌نام', 'ساختن حساب در تاریخ ایران: پیشرفت خواندن، شخصیت‌های محبوب، نظرها و نمایهٔ شما.', '/account/register'),
  component: RegisterPage,
})

function RegisterPage() {
  const { next } = Route.useSearch()
  const navigate = useNavigate()
  const { me, loaded } = useSession()
  useEffect(() => { if (loaded && me) void navigate({ to: next ?? '/me', replace: true }) }, [loaded, me, next, navigate])
  return (
    <AuthCard title={A.registerTitle} lede={A.registerLede}
      foot={<>{A.haveAccount} <Link to="/account/login" search={{ next }} className="ih-c-link">{A.login}</Link></>}>
      <AuthForm locale="fa" initial="register" headless compact />
      <ul className="ih-a-perks">
        <li>هر جا خواندن را رها کردید، از همان‌جا ادامه دهید</li>
        <li>شخصیت‌های محبوبتان را نشان کنید</li>
        <li>نظر بدهید، ویرایش کنید و پاسخ بگیرید</li>
        <li>نمایه‌ای زیبا برای خودتان، با نشان‌ها و خوانده‌ها</li>
      </ul>
    </AuthCard>
  )
}
