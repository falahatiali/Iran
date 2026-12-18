/** Types for Rumi's Divan-e Shams (3,230 ghazals, 34,661 couplets). */

export interface MeaningText {
  text: string
  ai: boolean
}

export interface ShamsBayt {
  l: readonly [string, string]
  m: MeaningText
}

export interface ShamsGhazal {
  n: number
  ganjoorId: number
  url: string
  metre: string
  rhyme: string
  letter: string
  letterSlug: string
  summary: MeaningText
  bayts: readonly ShamsBayt[]
}

export interface ShamsIndexEntry {
  n: number
  first: string
  second: string
  bayts: number
  letter: string
  letterSlug: string
  metre: string
  rhyme: string
}

export interface ShamsLetterGroup {
  slug: string
  label: string
  ghazals: readonly number[]
}

export interface FamousShamsMeta {
  n: number
  title: string
  theme: string
  note: string
}
