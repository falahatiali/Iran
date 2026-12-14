import { createFileRoute } from '@tanstack/react-router'
import { lazy, Suspense, useEffect, useState } from 'react'
import { seo } from '../../../lib/seo'

const NardTable = lazy(() => import('../../../components/nard/NardTable').then((m) => ({ default: m.NardTable })))

export const Route = createFileRoute('/games/nard/$code')({
  head: () => seo({ title: 'تخته‌نرد: میز بازی', description: 'میز یک بازی تخته‌نرد دو نفره.', path: '/games/nard', noindex: true }),
  component: Table,
})

// a table belongs to the signed-in players: nothing of it is rendered on the server
function Table() {
  const { code } = Route.useParams()
  const [mounted, setMounted] = useState(false)
  useEffect(() => setMounted(true), [])
  return mounted ? <Suspense fallback={null}><NardTable code={code} /></Suspense> : <div style={{ minBlockSize: '70vh' }} />
}
