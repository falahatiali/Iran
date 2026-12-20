/* The home page: one HTML for everyone (cacheable), and one hero for everyone. Under it a first-time reader gets the
 * three ways in and a first stop; a returning traveller, recognised in the browser (lib/home/visitor), gets a compact
 * «امروز در کاروان». Both then get «راه شاهی», the road of every dynasty, and the rest of the gateway. */
import { lazy, Suspense, useEffect, useState } from 'react'
import { VISITOR_BOOT_SCRIPT } from '../../lib/home/visitor'
import type { Gateway as GatewayData } from '../../lib/home/gateway'
import { AlmanacSection } from '../almanac/AlmanacSection'
import { GamesTeaser } from '../games/GamesTeaser'
import { GanjTeaser } from '../ganj/GanjTeaser'
import { MedalsTeaser } from '../medals/MedalsTeaser'
import { MonumentsPoster } from '../monuments/MonumentsPoster'
import { WhatsNewTeaser } from '../whats-new/WhatsNewTeaser'
import { Gateway } from './Gateway'
import { Hero } from './Hero'
import { NewVisitor } from './NewVisitor'
import { useVisitorMode } from './useVisitorMode'
import './home.css'
import './road.css'
import './gateway.css'
import './discovery.css'

const ReturningView = lazy(() => import('./ReturningView'))
const TestPanel = lazy(() => import('./TestPanel'))

export function HomePage({ test, gateway }: { test: boolean; gateway: GatewayData }) {
  const mode = useVisitorMode()
  // the HTML of / is prerendered without the query, so the panel appears only after hydration
  const [showTest, setShowTest] = useState(false)
  useEffect(() => setShowTest(test), [test])
  return (
    <div className="hm" data-mode={mode ?? 'pending'}>
      {/* before the first paint: mark a returning reader so CSS hides the welcome and holds the returning view's space */}
      <script dangerouslySetInnerHTML={{ __html: VISITOR_BOOT_SCRIPT }} />
      <Hero counts={gateway.counts} returning={mode === 'returning'} />
      {mode !== 'returning' && <NewVisitor />}
      {mode === null && <div className="hm-ret-slot" aria-hidden="true" />}
      {mode === 'returning' && (
        <Suspense fallback={<div className="hm-ret-slot is-on" aria-busy="true" />}>
          <ReturningView picks={gateway} />
        </Suspense>
      )}
      <MonumentsPoster />
      <WhatsNewTeaser />
      <AlmanacSection />
      <GanjTeaser />
      <GamesTeaser />
      <MedalsTeaser />
      <Gateway g={gateway} />
      {showTest && <Suspense fallback={null}><TestPanel /></Suspense>}
    </div>
  )
}
