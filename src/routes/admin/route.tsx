import { createFileRoute, Link, Outlet, useRouter, useRouterState } from '@tanstack/react-router'
import { useEffect } from 'react'
import { adminGate } from '../../server/adminApi'
import { AuthForm } from '../../components/comments/AuthForm'
import { AccountBar } from '../../components/comments/Thread'
import { useSession } from '../../components/comments/session'
import { strings } from '../../components/comments/strings'
import '../../components/comments/comments.css'
import '../../components/admin/admin.css'

const t = strings('fa')
const NAV = [
  { to: '/admin' as const, label: 'نمای کلی' },
  { to: '/admin/pages' as const, label: 'صفحه‌ها' },
  { to: '/admin/visits' as const, label: 'بازدیدها' },
  { to: '/admin/audience' as const, label: 'مخاطبان' },
  { to: '/admin/features' as const, label: 'قدم‌ها' },
  { to: '/admin/users' as const, label: 'کاربران' },
  { to: '/admin/birthdays' as const, label: 'آمار تولدها' },
  { to: '/admin/cities' as const, label: 'درخواست‌های شهرها' },
  { to: '/admin/contributions' as const, label: 'پیشنهادهای اصلاح' },
  { to: '/admin/retention' as const, label: 'یادآوری‌ها' },
  { to: '/admin/ganjnameh' as const, label: 'گنج‌نامه' },
  { to: '/admin/comments' as const, label: 'مدیریت نظرها' },
]

export const Route = createFileRoute('/admin')({
  loader: async () => {
    const r = await adminGate()
    return r.ok ? { access: r.access } : { access: 'guest' as const }
  },
  component: AdminShell,
})

function AdminShell() {
  const gate = Route.useLoaderData()
  const { me, loaded } = useSession()
  const router = useRouter()
  const path = useRouterState({ select: (s) => s.location.pathname })
  const here = path.replace(/\/$/, '') || '/admin'
  const on = (to: string) => here === to || (to === '/admin/users' && here === '/admin/reader')
  const access = !loaded ? gate.access : me?.isAdmin ? 'admin' : me ? 'forbidden' : 'guest'

  useEffect(() => {
    if (!loaded) return
    const next = me?.isAdmin ? 'admin' : me ? 'forbidden' : 'guest'
    if (next !== gate.access) void router.invalidate()
  }, [loaded, me, gate.access, router])

  if (access === 'guest') {
    return (
      <div className="ih-c-ui ih-admin ih-admin-narrow" dir="rtl">
        <div className="ih-c-discussion-inner"><AuthForm locale="fa" title="ورود مدیر" compact /></div>
      </div>
    )
  }
  if (access === 'forbidden') {
    return (
      <div className="ih-c-ui ih-admin ih-admin-narrow" dir="rtl">
        <div className="ih-c-discussion-inner"><p>{t.errors.forbidden}</p><AccountBar locale="fa" /></div>
      </div>
    )
  }
  return (
    <div className="ih-c-ui ih-admin" dir="rtl">
      <header className="ih-admin-head">
        <p className="ih-admin-kicker">پنل مدیریت</p>
        <div className="ih-admin-bar">
          <nav className="ih-admin-tabs" aria-label="بخش‌های پنل مدیریت">
            {NAV.map((l) => (
              <Link key={l.to} to={l.to} className={`ih-admin-tab ${on(l.to) ? 'is-on' : ''}`}>{l.label}</Link>
            ))}
          </nav>
          <AccountBar locale="fa" />
        </div>
      </header>
      <Outlet />
    </div>
  )
}
