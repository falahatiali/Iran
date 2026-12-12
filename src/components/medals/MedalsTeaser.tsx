/* A small card for the home page (or any page) that introduces the medals and leads to /medals. Self-contained: the
 * prerendered HTML holds only its words (the page stays light); the three medals it shows are drawn once the page is up,
 * in a space kept for them, and for a reader with medals it says how many they hold. */
import { lazy, Suspense, useEffect, useState } from 'react'
import { fa } from '../../lib/format'
import { useMedals } from './useMedals'
import './medals.css'

const Art = lazy(() => import('./MedalsTeaserArt'))

export function MedalsTeaser() {
  const { medals, signedIn } = useMedals()
  const held = medals.length
  const [drawn, setDrawn] = useState(false)
  useEffect(() => setDrawn(true), [])
  return (
    <aside className="mt-card" aria-labelledby="mt-title" data-testid="medals-teaser">
      <div className="mt-medals" aria-hidden="true">{drawn ? <Suspense fallback={null}><Art /></Suspense> : null}</div>
      <div className="mt-body">
        <p className="mt-kicker">نشان‌های دودمانی</p>
        <h2 className="mt-title" id="mt-title">{signedIn && held > 0 ? `${fa(held)} نشان داری` : 'برای هر دودمان، یک نشان'}</h2>
        <p className="mt-text">
          {signedIn && held > 0
            ? 'نشان‌هایت را ببین و ببین نشان بعدی چقدر مانده.'
            : 'چهل‌وهفت نشان، هر کدام از اثری واقعی همان دودمان. دودمانی را بخوان تا مفرغ و سیم و زرش را بگیری.'}
        </p>
        <a className="mh-btn is-primary" href="/medals">تالار نشان‌ها</a>
      </div>
    </aside>
  )
}
