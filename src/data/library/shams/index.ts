import indexData from './text/index.json'
import lettersData from './text/letters.json'
import metaData from './text/meta.json'
import type { ShamsIndexEntry, ShamsLetterGroup } from './types'

export * from './types'
export * from './paths'
export * from './famous'
export { analyzeRumiBaytArtistry, extractRumiBaytGlossary, type RumiGlossaryItem } from '../rumi/lexicon'

export const SHAMS_INDEX = indexData as unknown as readonly ShamsIndexEntry[]
export const SHAMS_LETTERS = lettersData as unknown as readonly ShamsLetterGroup[]
export const SHAMS_META = metaData

export function shamsEntry(n: number): ShamsIndexEntry | undefined {
  if (!Number.isInteger(n) || n < 1 || n > SHAMS_INDEX.length) return undefined
  return SHAMS_INDEX[n - 1]
}
