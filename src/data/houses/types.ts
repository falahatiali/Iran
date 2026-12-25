/**
 * «خاندان‌های بزرگ ایران»: a landing page (/houses) and one page per house.
 * Four kinds of statement are kept in separate, labelled fields and never mixed:
 *   evidence  what an inscription, a seal, a coin or an ancient historian records, with the source named;
 *   legend    what the house said of its own descent, and the stories told about it;
 *   view      «نگاه ما»: the site's own reading (liberty and property), apart from the sourced text;
 *   today     what the house means to people now.
 * Every evidence and legend block names its sources by id (the bibliography is in ./sources.ts). Persian only.
 */

/** How much first-hand record a house has: inscriptions and seals of its own time, later histories only, or a bare name. */
export type Evidence = 'strong' | 'fair' | 'thin'

export const EVIDENCE: Record<Evidence, { label: string; note: string; color: string }> = {
  strong: { label: 'سند فراوان', note: 'در کتیبه، سکه یا مُهر همان روزگار و در چند تاریخ‌نگار دیده می‌شود.', color: '#7fd1a8' },
  fair: { label: 'سند میانه', note: 'در کتیبه یا تاریخ‌نگاران هست، ولی از خودش کم می‌دانیم.', color: '#e9c46a' },
  thin: { label: 'سند اندک', note: 'جز نام و یکی دو اشاره چیزی در دست نیست.', color: '#e7a17a' },
}

export type HouseEmblemKey = 'diadem' | 'anvil' | 'sun' | 'standard' | 'bow' | 'fire' | 'boar'

/** One line of the catalog: enough for the landing grid, the map and the links between pages. */
export interface HouseSummary {
  slug: string
  name: string
  /** other spellings the reader may search for */
  alias: string
  latin: string
  /** the seat as the sources give it, in a few words */
  seat: string
  /** [lon, lat] of the seat, for the map; a region's middle when the seat is a region */
  coord: [number, number]
  /** how we know the seat: named in a record of the house's own time, reported by later writers, or not known at all */
  seatNote: 'attested' | 'reported' | 'unknown'
  /** when the house is seen in the record */
  spanLabel: string
  evidence: Evidence
  accent: string
  /** one-line hook for cards */
  tagline: string
  /** drawn by the site for the card; no banner or device of these houses has come down to us */
  emblem: HouseEmblemKey
}

export interface HouseSource {
  id: string
  author: string
  title: string
  /** publication and year, as printed */
  year: string
  url: string
  kind: 'ancient' | 'encyclopedia' | 'book' | 'inscription'
  /** true when the text itself was read for these pages; false when it is cited through another work that names it */
  read: boolean
}

export interface HousePhoto {
  id: string
  /** /media/houses/<file>.webp */
  src: string
  caption: string
  /** the Commons file page or museum object page */
  page: string
  author: string
  license: string
  museum?: string
  /** width / height */
  ratio: number
}

export interface HouseSection {
  id: string
  title: string
  layer: 'evidence' | 'legend'
  body: string[]
  sources: string[]
  photo?: string
}

export interface HouseFigure {
  name: string
  when: string
  role: string
  text: string
  sources: string[]
  /** a page of this site about the person */
  href?: string
}

export interface HouseMilestone {
  /** for ordering; negative = BCE */
  year: number
  when: string
  text: string
  sources: string[]
}

export interface House extends HouseSummary {
  /** SEO description, 120 to 155 characters, whole sentences */
  description: string
  lede: string[]
  facts: [string, string][]
  sections: HouseSection[]
  figures: HouseFigure[]
  timeline: HouseMilestone[]
  /** «آنچه نمی‌دانیم»: the gaps, said plainly */
  gaps: string[]
  /** «نگاه ما» */
  view: string[]
  /** «امروز» */
  today: string[]
  photos: HousePhoto[]
  /** pages of this site that go further */
  see: { href: string; label: string }[]
}
