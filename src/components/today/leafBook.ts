/* The reader's book of leaves, in this browser only (lib/today/day.ts has the rules). */
import { useEffect, useState } from 'react'
import { browserStorage, readJson, writeJson } from '../../lib/safeStorage'
import { BOOK_KEY, parseBook, withLeaf, type LeafBook } from '../../lib/today/day'

export const readBook = (): LeafBook => parseBook(readJson(browserStorage(), BOOK_KEY))

/** puts the leaf in the book; returns the book as it now stands */
export function keepLeaf(key: string, onIso: string): LeafBook {
  const s = browserStorage()
  const before = parseBook(readJson(s, BOOK_KEY))
  const after = withLeaf(before, key, onIso)
  if (after !== before) writeJson(s, BOOK_KEY, after)
  return after
}

/** the book, known only after hydration; `keep` (a leaf key and today's date) adds that leaf after a short look */
export function useLeafBook(keep?: { key: string; onIso: string } | null, afterMs = 4000): LeafBook | null {
  const [book, setBook] = useState<LeafBook | null>(null)
  const key = keep?.key, onIso = keep?.onIso
  useEffect(() => {
    setBook(readBook())
    if (!key || !onIso) return
    const t = window.setTimeout(() => setBook(keepLeaf(key, onIso)), afterMs)
    return () => window.clearTimeout(t)
  }, [key, onIso, afterMs])
  return book
}
