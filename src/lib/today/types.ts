/* «برگ امروز»: the shapes the leaf of one day shares between the server and the page. */
import type { Cited, DayItemKind, DayPortrait } from '../birthday/types'

export interface LeafLead {
  /** the entry it is built on: `site:…` for a dossier of this site, `wd:…` for a Wikidata item */
  id: string
  kind: DayItemKind
  /** true when the text is this site's own (a dossier entry or a written leaf), false for a Wikidata line */
  own: boolean
  title: string
  /** the dossier's own lines, or a person's description; a written leaf brings its own story */
  text?: string
  /** «نگاه ما»: the site's reading, kept apart from the account of what happened; only on written leaves */
  lens?: string
  /** the date as the source gives it: «۲۱ آذر ۱۲۸۴», or the source's Gregorian day before 1800 */
  date: string
  /** whole years between that date and this year's leaf */
  ago: number
  /** the date is the source's own Gregorian (or proleptic) day, not a Solar Hijri one */
  sourceCalendar: boolean
  href: string
  hrefLabel: string
  external: boolean
  sources: Cited[]
  portrait?: DayPortrait
}

export interface LeafItem { id: string; kind: DayItemKind; title: string; about?: string; year: string; href: string; external: boolean }

export interface Leaf {
  /** Solar Hijri MM-DD */
  key: string
  m: number
  d: number
  /** the Gregorian day it falls on this year, e.g. «۱۲ دسامبر»; it can move by a day in other years */
  gregorian: string
  lead: LeafLead
  also: LeafItem[]
  /** everything the data holds for this very day, for the link to the full list */
  total: number
  prev: string
  next: string
}
