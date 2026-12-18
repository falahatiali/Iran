import indexData from './text/index.json'
import lettersData from './text/letters.json'
import metaData from './text/meta.json'
import type { GhazalIndexEntry, LetterGroup } from './types'

export * from './types'
export * from './paths'
export * from './lexicon'

export const GHAZAL_INDEX = indexData as unknown as readonly GhazalIndexEntry[]
export const GHAZAL_LETTERS = lettersData as unknown as readonly LetterGroup[]
export const GHAZALIYAT_META = metaData

export function ghazalEntry(n: number): GhazalIndexEntry | undefined {
  if (!Number.isInteger(n) || n < 1 || n > GHAZAL_INDEX.length) return undefined
  return GHAZAL_INDEX[n - 1]
}
