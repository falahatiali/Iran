import type { Journey } from '../../server/engageApi'
import { ContinueReading } from './ContinueReading'
import { JourneyCards } from './JourneyCards'
import './progress.css'

/** Homepage: the reader's own place (when there is one) and the journeys. */
export function YourPath({ journeys }: { journeys: Journey[] }) {
  return (
    <section aria-labelledby="path-h" className="mx-auto max-w-7xl px-4 pt-16">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-sm font-bold tracking-[0.2em] text-turquoise-soft">گام به گام</p>
          <h2 id="path-h" className="mt-2 text-3xl md:text-4xl font-black">سفرها</h2>
        </div>
        <a href="/journeys" className="inline-flex min-h-11 items-center text-sm text-gold hover:text-gold-bright">همهٔ سفرها ←</a>
      </div>
      <ContinueReading />
      <div className="mt-6"><JourneyCards journeys={journeys} /></div>
    </section>
  )
}
