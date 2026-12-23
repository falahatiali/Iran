/* «پروندهٔ شاهنامه»: the people of the Shahnameh, their kin and their counts.
 * Three things are kept apart here, as everywhere on the site: what the poem text says (counts and quoted bayts,
 * read by a script from the Ganjoor text the site holds), what the tradition of the book says without a bayt on
 * the site to point at («روایت عمومی»), and the site's own reading («برداشت ما»). */

/** A bayt on the site: story slug, Ganjoor poem id, number of the bayt in that poem. */
export type BaytRef = readonly [story: string, ganjoorId: number, n: number]

export type PersonKind = 'king' | 'hero' | 'woman' | 'turan' | 'other'

export interface Person {
  id: string
  name: string
  /** one short line: who this is */
  role: string
  kind: PersonKind
  /** Whole words (or word pairs) that name this person in the text. Empty: the name is too ambiguous to count. */
  forms: readonly string[]
  /** count only inside these stories (a name shared with someone else) */
  onlyIn?: readonly string[]
  /** tokens that look like a form with an ending but are another word */
  not?: readonly string[]
  /** why the count is missing or narrower than a reader may expect */
  countNote?: string
}

export type KinType = 'father' | 'mother' | 'descent' | 'spouse'

/** `b` is the father / mother / forefather of `a`; for spouse the order means nothing. */
export interface Kin {
  a: string
  b: string
  t: KinType
  /** the bayt that says so, when the site holds it; without it the link is «روایت عمومی» */
  src?: BaytRef
}

export interface PersonStats {
  /** bayts that name the person */
  bayts: number
  /** [story slug, bayts] in the order of the book */
  stories: [string, number][]
  first: BaytRef
  last: BaytRef
  /** [person id, bayts shared] */
  co: [string, number][]
}

export interface DossierStats {
  /** [slug, title] of the stories that were counted, in the order of the book */
  stories: [string, string][]
  storyCount: number
  baytCount: number
  people: Record<string, PersonStats>
  /** the text of every bayt the dossier quotes, copied by the script from the poem files: key «story:id:n» */
  quotes: Record<string, [string, string]>
}

/** One line of «دفتر داد». `text` is what the bayts say; `view` is the site's reading and is shown apart. */
export interface DadEntry {
  id: string
  title: string
  text: string
  view: string
  bayts: readonly BaytRef[]
}
