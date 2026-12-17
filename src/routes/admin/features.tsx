import { createFileRoute } from '@tanstack/react-router'
import { lazy, Suspense, useEffect, useState } from 'react'
import { FEATURE_RE } from '../../lib/audience'
import { seo } from '../../lib/seo'

const View = lazy(() => import('../../components/admin/AdminAudience').then((m) => ({ default: m.AdminFeatures })))

export const Route = createFileRoute('/admin/features')({
  validateSearch: (s: Record<string, unknown>): { f?: string; days?: number } => ({
    f: typeof s.f === 'string' && FEATURE_RE.test(s.f) ? s.f : undefined, days: [1, 7, 90, 365].includes(Number(s.days)) ? Number(s.days) : undefined,
  }),
  head: () => seo({ title: 'قدم‌ها در فیچرها', description: 'گزارش پنل مدیریت تاریخ ایران.', path: '/admin/features', noindex: true }),
  component: Page,
})

function Page() {
  const { f, days } = Route.useSearch()
  const [mounted, setMounted] = useState(false)
  useEffect(() => setMounted(true), [])
  return mounted ? <Suspense fallback={null}><View feature={f} days={days} /></Suspense> : null
}
