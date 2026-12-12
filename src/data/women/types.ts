export type WomanGroup = 'power' | 'arts' | 'rights'
export interface Woman {
  slug: string
  name: string
  /** a short line under the name: role and place in time */
  role: string
  /** dates exactly as the sources give them; empty where no source gives any */
  years: string
  group: WomanGroup
  /** the order in time inside the list (a year; negative = BCE) */
  at: number
  /** a few short paragraphs: only what the cited sources say */
  text: string[]
  /** «نگاه ما»: the site's own reading, kept apart */
  ours?: string
  see: { href: string; label: string }[]
  /** where the facts come from; `url` only when it was opened and read */
  sources: { label: string; url?: string }[]
}
