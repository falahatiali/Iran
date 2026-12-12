/* «گنجینه‌ها»: one engine for the sourced catalogues (myths, thinkers, poets, capitals ...). Each door is a list of
 * entries with a page apiece: a few facts, a short text of what sources say, an open debate where there is one,
 * the site's own reading kept apart, links into the site, and references. Nothing here is invented. */
export interface DoorLink { href: string; label: string }
export interface DoorEntry {
  slug: string
  name: string
  /** one line under the name */
  line: string
  /** label and value pairs shown as a small table */
  facts: [string, string][]
  /** the order inside the door (a year, negative = BCE), when time order matters; otherwise list order */
  at?: number
  /** a group id of the door, when it has groups */
  group?: string
  text: string[]
  debate?: string
  ours?: string
  see: DoorLink[]
  refs: string[]
}
export interface DoorGroup { id: string; title: string }
export interface DoorMeta {
  key: string
  path: string
  label: string
  /** one line for the search dialog and the explore page */
  sub: string
  keywords: string
  /** the explore group it sits in */
  explore: 'library' | 'places' | 'daily' | 'play'
}
export interface DoorIntro {
  kicker: string
  h1: string
  /** `{n}` is replaced by the number of entries */
  lede: string
  metaTitle: string
  metaDescription: string
  groups?: DoorGroup[]
}
export interface DoorData { intro: DoorIntro; entries: readonly DoorEntry[] }
export interface Door extends DoorMeta, DoorIntro { entries: readonly DoorEntry[] }
