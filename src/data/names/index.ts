/* The names of «نام تو در تاریخ» (built by scripts/names.ts; see ./build.ts for the rules). The Shahnameh couplets
 * are kept verbatim in ./text and joined here. Server only: pages get one entry, the search gets the index. */
import data from './names.json'
import verses from './text/shahnameh-verses.json'
import type { NameEntry } from './types'
import type { NameIndexItem } from '../../lib/names/match'

export type { NameEntry } from './types'

const VERSES = verses as unknown as Record<string, [string, string]>

export const names: NameEntry[] = (data as NameEntry[]).map((n) => {
  const verse = VERSES[n.slug]
  return verse && n.shahnameh ? { ...n, shahnameh: { ...n.shahnameh, first: { ...n.shahnameh.first, verse } } } : n
})

const bySlug = new Map(names.map((n) => [n.slug, n]))
export const nameBySlug = (slug: string) => bySlug.get(slug)

/** what the search needs, in the dataset's order (Persian alphabetical) */
export const nameIndex: NameIndexItem[] = names.map((n) => ({
  slug: n.slug, name: n.name, latin: n.latin, variants: n.variants,
  ...(n.meaning ? { meaning: n.meaning } : {}), ...(n.gender ? { gender: n.gender } : {}),
}))
