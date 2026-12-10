/* «لحظهٔ شگفت»: one sentence the page computes, never guesses: how many years lay between a dated event of this
 * site's dossiers and the reader's birth (or this year). The event is read from the data with its sources, so a
 * test can hold the sentence to it. */
import { allDayEntries } from '../daily/onThisDay'
import type { BirthdayWonder, Cited } from '../../lib/birthday/types'
import { fa } from '../../lib/format'

/** Cyrus's entry into Babylon, 539 BCE: the dossier's entry and how the sentence names it */
export const WONDER_ANCHOR = { entryId: 'cyrus-ii:babylon', year: -539, phrase: 'گشوده‌شدن بابل به دست کوروش بزرگ' } as const

/** whole years from year a to year b (BCE negative); there is no year 0, so 1 BCE → 1 CE is one year */
export const yearsBetween = (a: number, b: number) => b - a - (a < 0 && b > 0 ? 1 : 0)

const big = (n: number) => fa(n.toLocaleString('en-US').replace(/,/g, '٬'))

export function wonder(birthYear: number | null, thisYear: number, entries = allDayEntries()): BirthdayWonder | null {
  const a = WONDER_ANCHOR
  const e = entries.find((x) => x.id === a.entryId)
  if (!e || e.y !== a.year || !e.sources.length) return null
  const sources: Cited[] = e.sources.map((s) => ({ title: s.title, ...(s.url ? { url: s.url } : {}) }))
  const when = `(${fa(-a.year)} پ.م.)`
  const text = birthYear != null
    ? `روزی که به دنیا آمدی، ${big(yearsBetween(a.year, birthYear))} سال از ${a.phrase} ${when} گذشته بود.`
    : `امسال ${big(yearsBetween(a.year, thisYear))} سال از ${a.phrase} ${when} می‌گذرد.`
  return { text, href: e.href, sources }
}
