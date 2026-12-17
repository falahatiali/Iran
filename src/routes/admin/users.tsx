import { createFileRoute } from '@tanstack/react-router'
import { lazy, Suspense, useEffect, useState } from 'react'
import { seo } from '../../lib/seo'

const AdminUsers = lazy(() => import('../../components/admin/AdminUsers').then((m) => ({ default: m.AdminUsers })))

export const Route = createFileRoute('/admin/users')({
  validateSearch: (s: Record<string, unknown>): { id?: number } => (Number(s.id) > 0 ? { id: Math.floor(Number(s.id)) } : {}),
  head: () => seo({ title: 'کاربران ثبت‌نام‌شده', description: 'فهرست کسانی که در تاریخ ایران حساب ساخته‌اند.', path: '/admin/users', noindex: true }),
  component: AdminUsersPage,
})

function AdminUsersPage() {
  const { id } = Route.useSearch()
  const [mounted, setMounted] = useState(false)
  useEffect(() => setMounted(true), [])
  return mounted ? <Suspense fallback={null}><AdminUsers open={id} /></Suspense> : null
}
