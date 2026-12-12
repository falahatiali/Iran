import { createFileRoute } from '@tanstack/react-router'
import { lazy, Suspense, useEffect, useState } from 'react'
import { seo } from '../../lib/seo'

const GanjGame = lazy(() => import('../../components/ganj/GanjGame').then((m) => ({ default: m.GanjGame })))

export const Route = createFileRoute('/ganjnameh/rah')({
  head: () => seo({ title: 'گنج‌نامه: راه', description: 'راه خان یکم گنج‌نامه، از درِ خانه تا پای الوند: هفت منزل و هفت معما.', path: '/ganjnameh/rah', noindex: true }),
  component: Rah,
})

// the road belongs to the signed-in traveller: nothing of it is rendered on the server
function Rah() {
  const [mounted, setMounted] = useState(false)
  useEffect(() => setMounted(true), [])
  return mounted ? <Suspense fallback={null}><GanjGame /></Suspense> : <div style={{ minBlockSize: '70vh' }} />
}
