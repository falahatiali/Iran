import { createFileRoute } from '@tanstack/react-router'
import { lazy, Suspense, useEffect, useState } from 'react'
import { seo } from '../../lib/seo'

const AdminCities = lazy(() => import('../../components/admin/AdminCities').then((m) => ({ default: m.AdminCities })))

export const Route = createFileRoute('/admin/cities')({
  head: () => seo({ title: 'درخواست‌های شهرها', description: 'کدام شهرها را مردم در «زادگاه من» باز کرده‌اند و کدام جست‌وجوها بی‌نتیجه مانده است.', path: '/admin/cities', noindex: true }),
  component: AdminCitiesPage,
})

function AdminCitiesPage() {
  const [mounted, setMounted] = useState(false)
  useEffect(() => setMounted(true), [])
  return mounted ? <Suspense fallback={null}><AdminCities /></Suspense> : null
}
