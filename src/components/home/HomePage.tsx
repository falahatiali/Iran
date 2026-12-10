/* The home page: one HTML for everyone (light and cacheable). A first-time reader gets the caravan's welcome and a
 * first stop; a returning traveller, recognised in the browser (lib/home/visitor), gets «امروز در کاروان». Both end
 * with «برگ امروز». */
import { lazy, Suspense, useEffect, useState } from 'react'
import { VISITOR_BOOT_SCRIPT } from '../../lib/home/visitor'
import { NewVisitor } from './NewVisitor'
import { TodayLeaf } from './TodayLeaf'
import { useVisitorMode } from './useVisitorMode'
import './home.css'

const ReturningView = lazy(() => import('./ReturningView'))
const TestPanel = lazy(() => import('./TestPanel'))

export function HomePage({ test }: { test: boolean }) {
  const mode = useVisitorMode()
  // the HTML of / is prerendered without the query, so the panel appears only after hydration
  const [showTest, setShowTest] = useState(false)
  useEffect(() => setShowTest(test), [test])
  return (
    <div className="hm" data-mode={mode ?? 'pending'}>
      {/* before the first paint: mark a returning reader so CSS hides the welcome and holds the returning view's space */}
      <script dangerouslySetInnerHTML={{ __html: VISITOR_BOOT_SCRIPT }} />
      {mode !== 'returning' && <NewVisitor />}
      {mode === null && <div className="hm-ret-slot" aria-hidden="true" />}
      {mode === 'returning' && (
        <Suspense fallback={<div className="hm-ret-slot is-on" aria-busy="true" />}>
          <ReturningView />
        </Suspense>
      )}
      <TodayLeaf />
      {showTest && <Suspense fallback={null}><TestPanel /></Suspense>}
    </div>
  )
}
