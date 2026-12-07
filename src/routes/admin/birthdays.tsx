import { createFileRoute } from '@tanstack/react-router'
import { lazy, Suspense, useEffect, useState } from 'react'
import { seo } from '../../lib/seo'

const AdminBirthdays = lazy(() => import('../../components/admin/AdminBirthdays').then((m) => ({ default: m.AdminBirthdays })))

export const Route = createFileRoute('/admin/birthdays')({
  head: () => seo({ title: 'آمار تولدها', description: 'چند نفر زادروزشان را در «تولد تو در تاریخ ایران» وارد کرده‌اند و کدام روزها.', path: '/admin/birthdays', noindex: true }),
  component: AdminBirthdaysPage,
})

function AdminBirthdaysPage() {
  const [mounted, setMounted] = useState(false)
  useEffect(() => setMounted(true), [])
  return mounted ? <Suspense fallback={null}><AdminBirthdays /></Suspense> : null
}
