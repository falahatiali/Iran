/* The notables of a day: births and deaths of notable Iranians and dated events of Iran's history, from Wikidata
 * (built by scripts/notables.ts; see ./build.ts for the rules). Server only: the list is large. Indexed by month and
 * day once, on first use. */
import data from './notables.json'
import type { Notable } from './types'

export type { Notable, NotableKind } from './types'

export const notables = data as Notable[]

const wikiTitle = (title: string) => encodeURIComponent(title.replace(/ /g, '_'))
/** the reader's source: the Persian Wikipedia article */
export const articleUrl = (n: Pick<Notable, 'article'>) => `https://fa.wikipedia.org/wiki/${wikiTitle(n.article)}`
/** where the date itself is stated */
export const wikidataUrl = (n: Pick<Notable, 'q'>) => `https://www.wikidata.org/wiki/${n.q}`

let byDay: Map<string, Notable[]> | null = null
/** every notable on this Gregorian month and day, the most notable first */
export function notablesOn(m: number, d: number): Notable[] {
  if (!byDay) {
    byDay = new Map()
    for (const n of notables) {
      const k = `${n.m}-${n.d}`
      const list = byDay.get(k)
      if (list) list.push(n)
      else byDay.set(k, [n])
    }
  }
  return byDay.get(`${m}-${d}`) ?? []
}
