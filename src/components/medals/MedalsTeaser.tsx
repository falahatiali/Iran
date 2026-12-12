/* A small card for the home page (or any page) that introduces the medals and leads to /medals. Self-contained: it draws
 * only the three emblems it shows, and for a reader with medals it says how many they hold. */
import { fa } from '../../lib/format'
import { MedalFrame } from './MedalFrame'
import { useMedals } from './useMedals'
import { rosette, wingedCrown } from './emblemsAncient'
import { latticeDome } from './emblemsLater'
import './medals.css'

export function MedalsTeaser() {
  const { medals, signedIn } = useMedals()
  const held = medals.length
  return (
    <aside className="mt-card" aria-labelledby="mt-title" data-testid="medals-teaser">
      <div className="mt-medals" aria-hidden="true">
        <MedalFrame rim="merlons" grade={3} size={76}>{rosette()}</MedalFrame>
        <MedalFrame rim="beads" grade={2} size={76}>{wingedCrown()}</MedalFrame>
        <MedalFrame rim="scallop" grade={1} size={76}>{latticeDome()}</MedalFrame>
      </div>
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
