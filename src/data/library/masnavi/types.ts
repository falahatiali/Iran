/** Types for Rumi's Masnavi-ye Ma'navi (6 Daftars, 972 sections, 25,637 couplets). */

export interface MeaningText {
  text: string
  ai: boolean
}

export interface MasnaviBayt {
  l: readonly [string, string]
  m: MeaningText
}

export interface MasnaviSection {
  d: number
  n: number
  title: string
  ganjoorId: number
  url: string
  metre: string
  summary: MeaningText
  bayts: readonly MasnaviBayt[]
}

export interface MasnaviIndexEntry {
  d: number
  n: number
  title: string
  first: string
  second: string
  bayts: number
}

export interface MasnaviDaftarMeta {
  num: number
  title: string
  sections: number
  bayts: number
  chunks: number
}

export interface FamousMasnaviMeta {
  d: number
  n: number
  title: string
  theme: string
  note: string
}
