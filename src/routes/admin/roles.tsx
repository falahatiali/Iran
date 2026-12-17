import { createFileRoute } from '@tanstack/react-router'
import { lazy, Suspense, useEffect, useState } from 'react'
import { seo } from '../../lib/seo'

const View = lazy(() => import('../../components/admin/AdminRoles').then((m) => ({ default: m.AdminRoles })))

export const Route = createFileRoute('/admin/roles')({
  validateSearch: (s: Record<string, unknown>): { id?: number } => (Number(s.id) > 0 ? { id: Math.floor(Number(s.id)) } : {}),
  head: () => seo({ title: 'نقش‌ها و دسترسی‌ها', description: 'گزارش پنل مدیریت تاریخ ایران.', path: '/admin/roles', noindex: true }),
  component: Page,
})

function Page() {
  const { id } = Route.useSearch()
  const [mounted, setMounted] = useState(false)
  useEffect(() => setMounted(true), [])
  return mounted ? <Suspense fallback={null}><View open={id} /></Suspense> : null
}
