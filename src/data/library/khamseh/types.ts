/** Types for Nezami Ganjavi's Khamseh (5 Ganj / 6 parts, 378 sections, 27,792 couplets). */

export interface MeaningText {
  text: string
  ai: boolean
}

export interface KhamsehBayt {
  l: readonly [string, string]
  m: MeaningText
}

export interface KhamsehSection {
  g: number
  n: number
  title: string
  ganjoorId: number
  url: string
  metre: string
  summary: MeaningText
  bayts: readonly KhamsehBayt[]
}

export interface KhamsehIndexEntry {
  g: number
  n: number
  title: string
  first: string
  second: string
  bayts: number
}

export interface KhamsehBookMeta {
  num: number
  slug: string
  title: string
  subtitle: string
  metre: string
  sections: number
  bayts: number
  chunks: number
}

export interface FamousKhamsehMeta {
  g: number
  n: number
  title: string
  theme: string
  note: string
}
