/* HTTP edge of «نام تو در تاریخ»: public reads, no account, the same answer for everyone. A name outside the dataset
 * is an answer too (nearest names and the people who bore it), never an error. Rules live in ./names/* and
 * ../lib/names/*. */
import { createServerFn } from '@tanstack/react-start'
import { obj } from './http'
import { nameBySlug, nameIndex } from '../data/names'
import { peopleNamed } from './names/people'
import { exactName, parseNameQuery, suggestNames, type NameIndexItem } from '../lib/names/match'
import type { NamePageData, UnknownName } from '../lib/names/types'

/** every name of the dataset, for the search page */
export const getNameIndex = createServerFn({ method: 'GET' }).handler(async (): Promise<NameIndexItem[]> => nameIndex)

/** one name's page; null for a slug that is not in the dataset */
export const getName = createServerFn({ method: 'GET' })
  .validator((d: { slug?: unknown }) => obj<{ slug?: unknown }>(d))
  .handler(async ({ data }): Promise<NamePageData | null> => {
    const entry = typeof data.slug === 'string' ? nameBySlug(data.slug) : undefined
    return entry ? { entry, people: peopleNamed([entry.name, ...entry.variants]) } : null
  })

/** a typed name: the slug when the dataset has it, otherwise what we can offer; null only for no name at all */
export const lookupName = createServerFn({ method: 'GET' })
  .validator((d: { q?: unknown }) => obj<{ q?: unknown }>(d))
  .handler(async ({ data }): Promise<{ slug: string } | UnknownName | null> => {
    const q = parseNameQuery(data.q)
    if (!q) return null
    const hit = exactName(q, nameIndex)
    return hit ? { slug: hit.slug } : { q, suggestions: suggestNames(q, nameIndex), people: peopleNamed([q]) }
  })
