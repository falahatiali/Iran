import indexData from './text/index.json'
import booksData from './text/books.json'
import metaData from './text/meta.json'
import { KHAMSEH_BOOK_SECTION_COUNTS, KHAMSEH_BOOKS_COUNT } from './paths'
import type { KhamsehBookMeta, KhamsehIndexEntry } from './types'

export * from './types'
export * from './paths'
export * from './famous'
export { analyzeKhamsehBaytArtistry, extractKhamsehBaytGlossary, type KhamsehGlossaryItem } from './lexicon'

export const KHAMSEH_INDEX = indexData as unknown as readonly KhamsehIndexEntry[]
export const KHAMSEH_BOOKS = booksData as unknown as readonly KhamsehBookMeta[]
export const KHAMSEH_META = metaData

const ENTRY_MAP = new Map<string, KhamsehIndexEntry>()
for (const e of KHAMSEH_INDEX) ENTRY_MAP.set(`${e.g}:${e.n}`, e)

export function khamsehEntry(g: number, n: number): KhamsehIndexEntry | undefined {
  return ENTRY_MAP.get(`${g}:${n}`)
}

export function khamsehBookMeta(g: number): KhamsehBookMeta | undefined {
  return KHAMSEH_BOOKS[g - 1]
}

export function khamsehPrevRef(g: number, n: number): { g: number; n: number } | null {
  if (n > 1) return { g, n: n - 1 }
  if (g > 1) return { g: g - 1, n: KHAMSEH_BOOK_SECTION_COUNTS[g - 2] }
  return null
}

export function khamsehNextRef(g: number, n: number): { g: number; n: number } | null {
  const maxN = KHAMSEH_BOOK_SECTION_COUNTS[g - 1]
  if (n < maxN) return { g, n: n + 1 }
  if (g < KHAMSEH_BOOKS_COUNT) return { g: g + 1, n: 1 }
  return null
}
