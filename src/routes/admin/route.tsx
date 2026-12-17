import { createFileRoute, Outlet, useRouter, useRouterState } from '@tanstack/react-router'
import { useEffect } from 'react'
import { adminGate } from '../../server/adminApi'
import { AuthForm } from '../../components/comments/AuthForm'
import { AccountBar } from '../../components/comments/Thread'
import { useSession } from '../../components/comments/session'
import { strings } from '../../components/comments/strings'
import '../../components/comments/comments.css'
import '../../components/admin/admin.css'
import '../../components/admin/adminPanel.css'
import { AdminShell } from '../../components/admin/AdminShell'

const t = strings('fa')

export const Route = createFileRoute('/admin')({
  loader: async () => {
    const r = await adminGate()
    return r.ok ? { access: r.access } : { access: 'guest' as const }
  },
  component: AdminGate,
})

function AdminGate() {
  const gate = Route.useLoaderData()
  const { me, loaded } = useSession()
  const router = useRouter()
  const path = useRouterState({ select: (s) => s.location.pathname })
  // any member of the panel's team may enter; each page and each call then checks its own right
  const access = !loaded ? gate.access : me?.staff ? 'admin' : me ? 'forbidden' : 'guest'

  useEffect(() => {
    if (!loaded) return
    const next = me?.staff ? 'admin' : me ? 'forbidden' : 'guest'
    if (next !== gate.access) void router.invalidate()
  }, [loaded, me, gate.access, router])

  if (access === 'guest') {
    return (
      <div className="ih-c-ui ih-admin ih-admin-narrow adm-gate" dir="rtl">
        <div className="ih-c-discussion-inner"><AuthForm locale="fa" title="ورود مدیر" compact /></div>
      </div>
    )
  }
  if (access === 'forbidden') {
    return (
      <div className="ih-c-ui ih-admin ih-admin-narrow adm-gate" dir="rtl">
        <div className="ih-c-discussion-inner"><p>{t.errors.forbidden}</p><AccountBar locale="fa" /></div>
      </div>
    )
  }
  return <AdminShell path={path}><div className="ih-admin"><Outlet /></div></AdminShell>
}
