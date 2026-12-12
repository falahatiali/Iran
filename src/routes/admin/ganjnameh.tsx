import { createFileRoute } from '@tanstack/react-router'
import { lazy, Suspense, useEffect, useState } from 'react'
import { seo } from '../../lib/seo'

const AdminGanj = lazy(() => import('../../components/admin/AdminGanj').then((m) => ({ default: m.AdminGanj })))

export const Route = createFileRoute('/admin/ganjnameh')({
  head: () => seo({ title: 'گنج‌نامه', description: 'مسافران گنج‌نامه، قیف پیشرفت منزل به منزل، سختی و وضع هر معما و آخرین پاسخ‌ها.', path: '/admin/ganjnameh', noindex: true }),
  component: AdminGanjPage,
})

function AdminGanjPage() {
  const [mounted, setMounted] = useState(false)
  useEffect(() => setMounted(true), [])
  return mounted ? <Suspense fallback={null}><AdminGanj /></Suspense> : null
}
