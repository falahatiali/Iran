/* A dated entry from Wikidata: a notable Iranian's birth or death, or an event of Iran's history, on an exact day. */
export type NotableKind = 'birth' | 'death' | 'event'

export interface Notable {
  /** the Wikidata item, e.g. Q334871 */
  q: string
  kind: NotableKind
  /** proleptic Gregorian year (negative = BCE), month and day */
  y: number
  m: number
  d: number
  /** the Persian label (or the site's own spelling of the name) */
  name: string
  /** the Persian description on Wikidata (people only) */
  about?: string
  /** the title of the Persian Wikipedia article */
  article: string
  /** Wikipedia editions with an article on it: the order of notability on a day */
  links: number
}
