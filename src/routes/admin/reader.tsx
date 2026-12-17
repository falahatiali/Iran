import { createFileRoute } from '@tanstack/react-router'
import { lazy, Suspense, useEffect, useState } from 'react'
import { seo } from '../../lib/seo'

const View = lazy(() => import('../../components/admin/AdminJourney').then((m) => ({ default: m.AdminReader })))

export const Route = createFileRoute('/admin/reader')({
  validateSearch: (s: Record<string, unknown>): { id: number } => ({ id: Number.isInteger(Number(s.id)) && Number(s.id) > 0 ? Number(s.id) : 0 }),
  head: () => seo({ title: 'پروندهٔ خواننده', description: 'گزارش پنل مدیریت تاریخ ایران.', path: '/admin/reader', noindex: true }),
  component: Page,
})

function Page() {
  const { id } = Route.useSearch()
  const [mounted, setMounted] = useState(false)
  useEffect(() => setMounted(true), [])
  return mounted ? <Suspense fallback={null}><View id={id} /></Suspense> : null
}
