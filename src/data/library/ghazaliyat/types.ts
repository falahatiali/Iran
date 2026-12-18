/** Types for Saadi's Divan & Ghazaliyat (637 ghazals, 6,293 couplets). */

export interface MeaningText {
  text: string
  ai: boolean
}

export interface SaadiBayt {
  l: readonly [string, string]
  m: MeaningText
}

export interface SaadiGhazal {
  n: number
  ganjoorId: number
  url: string
  metre: string
  rhyme: string
  letter: string
  letterSlug: string
  summary: MeaningText
  bayts: readonly SaadiBayt[]
}

export interface GhazalIndexEntry {
  n: number
  first: string
  second: string
  bayts: number
  letter: string
  letterSlug: string
  metre: string
  rhyme: string
}

export interface LetterGroup {
  slug: string
  label: string
  ghazals: readonly number[]
}

export interface GlossaryItem {
  word: string
  meaning: string
}

export interface FamousGhazalMeta {
  n: number
  title: string
  theme: string
  note: string
}
