import { createFileRoute } from '@tanstack/react-router'
import { lazy, Suspense, useEffect, useState } from 'react'
import { FILTER_KEYS } from '../../lib/audience'
import { seo } from '../../lib/seo'

const View = lazy(() => import('../../components/admin/AdminAudience').then((m) => ({ default: m.AdminAudience })))
type Search = { days?: number } & { [K in (typeof FILTER_KEYS)[number]]?: string }

export const Route = createFileRoute('/admin/audience')({
  validateSearch: (s: Record<string, unknown>): Search => {
    const out: Search = {}
    for (const k of FILTER_KEYS) { const v = s[k]; if ((typeof v === 'string' || typeof v === 'number') && String(v).length <= 80 && String(v)) out[k] = String(v) }
    if ([1, 7, 90, 365].includes(Number(s.days))) out.days = Number(s.days)
    return out
  },
  head: () => seo({ title: 'مخاطبان', description: 'گزارش پنل مدیریت تاریخ ایران.', path: '/admin/audience', noindex: true }),
  component: Page,
})

function Page() {
  const search = Route.useSearch()
  const [mounted, setMounted] = useState(false)
  useEffect(() => setMounted(true), [])
  return mounted ? <Suspense fallback={null}><View search={search} /></Suspense> : null
}
