import { createFileRoute } from '@tanstack/react-router'
import { lazy, Suspense, useEffect, useState } from 'react'
import { seo } from '../lib/seo'
import { PANEL_TABS, type PanelTab } from '../components/account/panelTabs'

const Panel = lazy(() => import('../components/account/Panel').then((m) => ({ default: m.Panel })))

export const Route = createFileRoute('/me')({
  validateSearch: (s: Record<string, unknown>): { tab?: PanelTab } => ({ tab: PANEL_TABS.some((t) => t.id === s.tab) ? (s.tab as PanelTab) : undefined }),
  head: () => seo({ title: 'پنل من', description: 'خوانده‌ها، شخصیت‌های محبوب، نظرها و تنظیمات حساب شما.', path: '/me', noindex: true }),
  component: MePage,
})

function MePage() {
  const { tab } = Route.useSearch()
  const [mounted, setMounted] = useState(false)
  useEffect(() => setMounted(true), [])
  return mounted ? <Suspense fallback={<div className="min-h-[60vh]" />}><Panel tab={tab ?? 'overview'} /></Suspense> : <div className="min-h-[60vh]" />
}
