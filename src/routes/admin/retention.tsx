import { createFileRoute } from '@tanstack/react-router'
import { lazy, Suspense, useEffect, useState } from 'react'
import { seo } from '../../lib/seo'

const AdminRetention = lazy(() => import('../../components/admin/AdminRetention').then((m) => ({ default: m.AdminRetention })))

export const Route = createFileRoute('/admin/retention')({
  head: () => seo({ title: 'یادآوری‌ها', description: 'شمار مشترکان یادآوری تولد و «امروز در تاریخ ایران» و پیام‌های فرستاده‌شده.', path: '/admin/retention', noindex: true }),
  component: AdminRetentionPage,
})

function AdminRetentionPage() {
  const [mounted, setMounted] = useState(false)
  useEffect(() => setMounted(true), [])
  return mounted ? <Suspense fallback={null}><AdminRetention /></Suspense> : null
}
