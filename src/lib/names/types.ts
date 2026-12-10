/* What «نام تو در تاریخ» pages receive from the server: an entry of the dataset, or a name that is not in it,
 * and the people of the site who bore that name. Client-safe types. */
import type { NameEntry } from '../../data/names/types'
import type { NameIndexItem } from './match'

export type PersonKind = 'ruler' | 'shahnameh' | 'notable'

/** someone on the site, or in its sourced lists, whose first name is the name */
export interface PersonMatch {
  kind: PersonKind
  name: string
  /** one line: the dynasty and reign, the role in the story, or the Wikidata description and year */
  note: string
  href: string
  /** a Wikipedia article rather than a page of the site */
  external?: boolean
}

export interface PeopleNamed {
  rulers: PersonMatch[]
  shahnameh: PersonMatch[]
  notables: PersonMatch[]
}

export interface NamePageData {
  entry: NameEntry
  people: PeopleNamed
}

/** the answer for a name the dataset does not hold: never an error */
export interface UnknownName {
  q: string
  suggestions: NameIndexItem[]
  people: PeopleNamed
}

export const peopleCount = (p: PeopleNamed) => p.rulers.length + p.shahnameh.length + p.notables.length
