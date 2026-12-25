/* What the two log stores (SQL and in-memory) share about the daily sums that outlive the raw rows. */
import type { StepCount } from './audienceTypes'

/** Tehran has kept UTC+3:30 all year since 1401 (2022) */
const TEHRAN_MS = 12_600_000
export const dayOf = (ms: number) => new Date(ms + TEHRAN_MS).toISOString().slice(0, 10)

/** the steps still in the raw log and the daily sums of those that have left it, as one list in the report's order.
 * People cannot be summed over days, so they are those of the raw rows. */
export function mergeSteps(raw: StepCount[], old: StepCount[]): StepCount[] {
  const m = new Map<string, StepCount>()
  for (const r of [...raw, ...old]) {
    const k = `${r.feature}\n${r.step}`
    const had = m.get(k)
    m.set(k, had ? { ...had, events: had.events + r.events, visits: had.visits + r.visits, people: had.people + r.people, firstAt: Math.min(had.firstAt, r.firstAt), lastAt: Math.max(had.lastAt, r.lastAt) } : { ...r })
  }
  return [...m.values()].sort((a, b) => (a.feature < b.feature ? -1 : a.feature > b.feature ? 1 : a.firstAt - b.firstAt || (a.step < b.step ? -1 : 1)))
}
