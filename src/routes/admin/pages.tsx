import { createFileRoute } from '@tanstack/react-router'
import { lazy, Suspense, useEffect, useState } from 'react'
import { seo } from '../../lib/seo'

const View = lazy(() => import('../../components/admin/AdminJourney').then((m) => ({ default: m.AdminPages })))

export const Route = createFileRoute('/admin/pages')({
  validateSearch: (s: Record<string, unknown>): { path?: string } => ({ path: typeof s.path === 'string' && s.path.startsWith('/') ? s.path.slice(0, 200) : undefined }),
  head: () => seo({ title: 'آمار صفحه‌ها', description: 'گزارش پنل مدیریت تاریخ ایران.', path: '/admin/pages', noindex: true }),
  component: Page,
})

function Page() {
  const { path } = Route.useSearch()
  const [mounted, setMounted] = useState(false)
  useEffect(() => setMounted(true), [])
  return mounted ? <Suspense fallback={null}><View path={path} /></Suspense> : null
}
