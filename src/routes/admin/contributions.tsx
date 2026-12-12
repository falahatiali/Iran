import { createFileRoute } from '@tanstack/react-router'
import { lazy, Suspense, useEffect, useState } from 'react'
import { seo } from '../../lib/seo'

const AdminContributions = lazy(() => import('../../components/admin/AdminContributions').then((m) => ({ default: m.AdminContributions })))

export const Route = createFileRoute('/admin/contributions')({
  head: () => seo({ title: 'پیشنهادهای اصلاح', description: 'پیشنهادهایی که خوانندگان برای درست‌تر شدن صفحه‌ها فرستاده‌اند و تصمیم دربارهٔ هر کدام.', path: '/admin/contributions', noindex: true }),
  component: AdminContributionsPage,
})

function AdminContributionsPage() {
  const [mounted, setMounted] = useState(false)
  useEffect(() => setMounted(true), [])
  return mounted ? <Suspense fallback={null}><AdminContributions /></Suspense> : null
}
