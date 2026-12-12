export type WordGroup = 'power' | 'property' | 'place' | 'writing' | 'money' | 'modern'
export interface Word {
  slug: string
  /** the word as it is written in Persian */
  term: string
  /** a plain spelling in Latin letters, for the address */
  latin: string
  group: WordGroup
  /** one plain sentence a ten-year-old can read */
  meaning: string
  /** a little more: where it comes from (only when sure) and where it shows up in Iran's history */
  more: string[]
  /** the site's own reading, one short paragraph, labelled apart from the meaning */
  ours?: string
  see: { href: string; label: string }[]
}
