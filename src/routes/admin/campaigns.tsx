import { createFileRoute } from '@tanstack/react-router'
import { lazy, Suspense, useEffect, useState } from 'react'
import { seo } from '../../lib/seo'

const AdminCampaigns = lazy(() => import('../../components/admin/AdminCampaigns').then((m) => ({ default: m.AdminCampaigns })))

export const Route = createFileRoute('/admin/campaigns')({
  head: () => seo({
    title: 'کمپین‌های ایمیل',
    description: 'مدیریت قالب‌های داینامیک ایمیل، مخاطبان، زمان‌بندی، پیش‌نمایش زنده و تاریخچهٔ ارسال.',
    path: '/admin/campaigns',
    noindex: true,
  }),
  component: AdminCampaignsPage,
})

function AdminCampaignsPage() {
  const [mounted, setMounted] = useState(false)
  useEffect(() => setMounted(true), [])
  return mounted ? <Suspense fallback={null}><AdminCampaigns /></Suspense> : null
}
