import indexData from './text/index.json'
import daftarsData from './text/daftars.json'
import metaData from './text/meta.json'
import { MASNAVI_DAFTAR_SECTION_COUNTS, MASNAVI_DAFTARS_COUNT } from './paths'
import type { MasnaviDaftarMeta, MasnaviIndexEntry } from './types'

export * from './types'
export * from './paths'
export * from './famous'
export { analyzeRumiBaytArtistry, extractRumiBaytGlossary, type RumiGlossaryItem } from '../rumi/lexicon'

export const MASNAVI_INDEX = indexData as unknown as readonly MasnaviIndexEntry[]
export const MASNAVI_DAFTARS = daftarsData as unknown as readonly MasnaviDaftarMeta[]
export const MASNAVI_META = metaData

const ENTRY_MAP = new Map<string, MasnaviIndexEntry>()
for (const e of MASNAVI_INDEX) ENTRY_MAP.set(`${e.d}:${e.n}`, e)

export function masnaviEntry(d: number, n: number): MasnaviIndexEntry | undefined {
  return ENTRY_MAP.get(`${d}:${n}`)
}

export function masnaviPrevRef(d: number, n: number): { d: number; n: number } | null {
  if (n > 1) return { d, n: n - 1 }
  if (d > 1) return { d: d - 1, n: MASNAVI_DAFTAR_SECTION_COUNTS[d - 2] }
  return null
}

export function masnaviNextRef(d: number, n: number): { d: number; n: number } | null {
  const maxN = MASNAVI_DAFTAR_SECTION_COUNTS[d - 1]
  if (n < maxN) return { d, n: n + 1 }
  if (d < MASNAVI_DAFTARS_COUNT) return { d: d + 1, n: 1 }
  return null
}
