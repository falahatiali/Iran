import { createFileRoute } from '@tanstack/react-router'
import { lazy, Suspense, useEffect, useState } from 'react'
import { seo } from '../../lib/seo'

const View = lazy(() => import('../../components/admin/AdminJourney').then((m) => ({ default: m.AdminOverview })))

export const Route = createFileRoute('/admin/')({
  head: () => seo({ title: 'نمای کلی مدیریت', description: 'گزارش پنل مدیریت تاریخ ایران.', path: '/admin', noindex: true }),
  component: Page,
})

function Page() {

  const [mounted, setMounted] = useState(false)
  useEffect(() => setMounted(true), [])
  return mounted ? <Suspense fallback={null}><View /></Suspense> : null
}
