import { createFileRoute } from '@tanstack/react-router'
import { lazy, Suspense, useEffect, useState } from 'react'
import { isAdminGamesRange, type AdminGamesRange } from '../../lib/games/catalog'
import { seo } from '../../lib/seo'

const View = lazy(() => import('../../components/admin/AdminGames').then((m) => ({ default: m.AdminGames })))

type Search = { range?: AdminGamesRange }

export const Route = createFileRoute('/admin/games')({
  validateSearch: (s: Record<string, unknown>): Search => {
    const out: Search = {}
    if (isAdminGamesRange(s.range) && s.range !== '30d') out.range = s.range
    return out
  },
  head: () => seo({ title: 'گزارش بازی‌ها', description: 'گزارش آمار بازی‌های سایت در پنل مدیریت تاریخ ایران.', path: '/admin/games', noindex: true }),
  component: Page,
})

function Page() {
  const search = Route.useSearch()
  const [mounted, setMounted] = useState(false)
  useEffect(() => setMounted(true), [])
  return mounted ? <Suspense fallback={null}><View range={search.range ?? '30d'} /></Suspense> : null
}
