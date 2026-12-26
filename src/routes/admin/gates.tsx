import { createFileRoute } from '@tanstack/react-router'
import { lazy, Suspense, useEffect, useState } from 'react'
import { seo } from '../../lib/seo'

const AdminGates = lazy(() => import('../../components/admin/AdminGates').then((m) => ({ default: m.AdminGates })))

export const Route = createFileRoute('/admin/gates')({
  head: () => seo({ title: 'ویژهٔ اعضا', description: 'بخش‌هایی از سایت که برای دیدنشان باید وارد شد، با کلید روشن و خاموش هر کدام.', path: '/admin/gates', noindex: true }),
  component: AdminGatesPage,
})

function AdminGatesPage() {
  const [mounted, setMounted] = useState(false)
  useEffect(() => setMounted(true), [])
  return mounted ? <Suspense fallback={null}><AdminGates /></Suspense> : null
}
