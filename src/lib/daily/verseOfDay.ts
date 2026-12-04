/* Which poem the homepage shows today: the bayt of the day (Hafez, the Bustan or the Golestan in turn) and the
 * Hafez fal of the day. Pure picks over the books' own indexes; the text itself is loaded by the component. */
import { pickIndex } from './pick'

export const GHAZALS = 495

export type VerseRef =
  | { book: 'hafez'; n: number }
  | { book: 'bustan' | 'golestan'; chapter: string; n: number }

/** Today's fal: one ghazal for everyone on this date, as Ganjoor numbers them. */
export const falOfDay = (dayNum: number) => 1 + pickIndex(GHAZALS, dayNum, 'fal')

/** Today's bayt source; chapters are [slug, sections, title] as in the Saadi meta file. */
export function baytOfDay(dayNum: number, saadiChapters: Record<'bustan' | 'golestan', readonly (readonly [string, number, string])[]>): VerseRef {
  const turn = ((dayNum % 3) + 3) % 3
  if (turn === 0) {
    let n = 1 + pickIndex(GHAZALS, dayNum, 'bayt')
    if (n === falOfDay(dayNum)) n = (n % GHAZALS) + 1
    return { book: 'hafez', n }
  }
  const book = turn === 1 ? 'bustan' : 'golestan'
  const flat = saadiChapters[book].flatMap(([slug, count]) => Array.from({ length: count }, (_, i) => ({ chapter: slug, n: i + 1 })))
  return { book, ...flat[pickIndex(flat.length, dayNum, `bayt-${book}`)] }
}

/** Which bayt of the poem: one with a meaning when there is one, so the card can explain it. */
export function chooseBayt(blocks: readonly object[], dayNum: number): number {
  const verses = blocks.map((b, i) => ({ b: b as { l?: unknown; m?: unknown }, i })).filter((x) => x.b.l)
  if (!verses.length) return -1
  const withMeaning = verses.filter((x) => x.b.m)
  const pool = withMeaning.length ? withMeaning : verses
  return pool[pickIndex(pool.length, dayNum, 'which-bayt')].i
}
