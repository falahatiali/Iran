/**
 * Iranian festivals: a landing page (/festivals) and one page per festival.
 * Every claim names its sources by id with a locator (page, chapter or section); the bibliography is in ./sources.ts.
 * Claims the sources dispute carry `contested`. Our own reading («نگاه ما») lives apart, in `view`. Persian only.
 */
import type { DateRule } from './calendar'

export type Season = 'spring' | 'summer' | 'autumn' | 'winter'

/** big national feasts, the twelve name-day feasts of the old calendar, and seasonal or folk festivals */
export type FestivalKind = 'great' | 'name-day' | 'seasonal'

/** the drawn emblem of a festival (see components/festivals/FestivalIcon) */
export type IconKey =
  | 'sun-sprout' | 'fire-jump' | 'sabzeh' | 'souls' | 'lamp' | 'drop' | 'arrow' | 'plant' | 'crown' | 'sun-crown'
  | 'waves' | 'fire-altar' | 'fan' | 'pomegranate' | 'sunrise' | 'flower' | 'bonfire' | 'rain' | 'earth' | 'seasons'

export interface FestivalSummary {
  slug: string
  name: string
  latin: string
  /** other names, as found in the sources */
  aka?: string[]
  kind: FestivalKind
  season: Season
  date: DateRule
  /** how the date reads, e.g. «۱۰ بهمن» or «شب پیش از آخرین چهارشنبهٔ سال» */
  dateLabel: string
  icon: IconKey
  /** card glow */
  accent: string
  /** one line for cards */
  tagline: string
}

/** a citation: a source id from ./sources.ts and where in it (page, chapter, section) */
export interface Cite { id: string; at: string }

export interface FestivalSection {
  id: string
  title: string
  body: string[]
  cites: Cite[]
  /** a photo id from this festival's photos, shown beside the section */
  photo?: string
  /** set when the sources disagree or the claim is a hypothesis; the reason is spelled out in the body */
  contested?: boolean
}

/** one step of the festival's history: an era, what the sources record then, and who said it */
export interface EraNote {
  era: string
  /** e.g. «سدهٔ چهارم ه.ق.» or «۱۳۱۷ خورشیدی» */
  when: string
  text: string
  cites: Cite[]
  /** a page on this site about the person or period */
  link?: { href: string; label: string }
  contested?: boolean
}

/** a couplet, quoted verbatim from the edition named in `ref` */
export interface Verse { a: string; b: string; poet: string; ref: string; url: string }

export interface FestivalPhoto {
  id: string
  /** /media/festivals/<slug>/<id>.webp; a 640px variant sits beside it as <id>-640.webp */
  src: string
  caption: string
  /** the Commons file page */
  page: string
  author: string
  license: string
  /** width / height */
  ratio: number
}

export interface Festival extends FestivalSummary {
  /** meta description, 70–160 characters */
  description: string
  /** opening paragraphs, and the sources behind them */
  lede: string[]
  ledeCites: Cite[]
  /** short label/value pairs for the side card */
  facts: [string, string][]
  /** «نام» card: the meaning of the name, with its source */
  name_meaning: { text: string; cites: Cite[] }
  sections: FestivalSection[]
  history: EraNote[]
  verses?: Verse[]
  /** a UNESCO Intangible Cultural Heritage inscription */
  unesco?: { year: number; title: string; url: string; states: string }
  photos: FestivalPhoto[]
  related: {
    festivals: string[]
    links: { href: string; label: string; note: string }[]
  }
  /** «نگاه ما»: our own reading, kept apart from the sourced text; no citations, no new facts */
  view: string[]
}

export interface FestivalSource {
  id: string
  author: string
  title: string
  /** publication and year, as printed */
  year: string
  url: string
  kind: 'primary' | 'encyclopedia' | 'unesco' | 'official'
}
