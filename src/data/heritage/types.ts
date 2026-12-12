export type HeritageEra = 'prehistory' | 'ancient' | 'long' | 'medieval' | 'recent' | 'nature'
export interface HeritageSite {
  slug: string
  /** the Persian name used on the site */
  name: string
  /** the name on UNESCO's list */
  unesco: string
  /** the id of the property on whc.unesco.org/en/list/<id> */
  id: number
  inscribed: number
  kind: 'cultural' | 'natural'
  era: HeritageEra
  /** a year for ordering inside an era (negative = BCE); the display text is `period` */
  from: number
  /** provinces as UNESCO or the property's own parts name them; empty when the property spans many */
  provinces: string[]
  /** one line: when it was made or lived in */
  period: string
  /** a plain summary: only what UNESCO's page and the site's own pages state */
  text: string[]
  /** «نگاه ما»: the site's own reading, one short paragraph, only where the page's facts support it */
  ours?: string
  /** pages of the site about the same place, people or time */
  see: { href: string; label: string }[]
}
