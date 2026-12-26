import { createFileRoute } from '@tanstack/react-router'
import { lazy, Suspense, useEffect, useState } from 'react'
import { seo } from '../../lib/seo'

const View = lazy(() => import('../../components/admin/AdminHealth').then((m) => ({ default: m.AdminHealth })))

export const Route = createFileRoute('/admin/health')({
  head: () => seo({ title: 'سلامت سامانه', description: 'گزارش پنل مدیریت تاریخ ایران.', path: '/admin/health', noindex: true }),
  component: Page,
})

function Page() {
  const [mounted, setMounted] = useState(false)
  useEffect(() => setMounted(true), [])
  return mounted ? <Suspense fallback={null}><View /></Suspense> : null
}
