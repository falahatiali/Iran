import { createFileRoute } from '@tanstack/react-router'
import { lazy, Suspense, useEffect, useState } from 'react'
import { seo } from '../../lib/seo'

const View = lazy(() => import('../../components/admin/AdminJourney').then((m) => ({ default: m.AdminVisits })))

export const Route = createFileRoute('/admin/visits')({
  validateSearch: (s: Record<string, unknown>): { id?: string } => ({ id: typeof s.id === 'string' && /^[A-Za-z0-9_-]{16,32}$/.test(s.id) ? s.id : undefined }),
  head: () => seo({ title: 'بازدیدها', description: 'گزارش پنل مدیریت تاریخ ایران.', path: '/admin/visits', noindex: true }),
  component: Page,
})

function Page() {
  const { id } = Route.useSearch()
  const [mounted, setMounted] = useState(false)
  useEffect(() => setMounted(true), [])
  return mounted ? <Suspense fallback={null}><View id={id} /></Suspense> : null
}
