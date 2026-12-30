/* This browser's journeys in «نامه می‌رسد» (localStorage). Read only inside effects or handlers, never while
 * rendering, so the server page and the first client render agree. */
import { cleanJourneys, JOURNEY_STORE, REPLAY_EVENT, unpackJourneys, packJourneys, type Journeys } from '../../lib/replay/journeys'

export const readJourneys = (): Journeys => {
  try { return unpackJourneys(localStorage.getItem(JOURNEY_STORE), Date.now()) } catch { return {} }
}

/** sets (or, with `start` null, forgets) one series' start day and tells the sync and open pages */
export function setJourney(series: string, start: string | null, detail: 'local' | 'account' = 'local') {
  try {
    const all = { ...readJourneys() }
    if (start) all[series] = { start, at: Date.now() }
    else delete all[series]
    localStorage.setItem(JOURNEY_STORE, packJourneys(cleanJourneys(all, Date.now() + 1000)))
    window.dispatchEvent(new CustomEvent(REPLAY_EVENT, { detail }))
  } catch { /* storage denied */ }
}

export function writeJourneys(j: Journeys) {
  try {
    localStorage.setItem(JOURNEY_STORE, packJourneys(j))
    window.dispatchEvent(new CustomEvent(REPLAY_EVENT, { detail: 'account' }))
  } catch { /* storage denied */ }
}
