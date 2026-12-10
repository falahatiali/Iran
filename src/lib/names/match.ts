/* Finding a typed name in «نام تو در تاریخ»: one key for every spelling (Arabic letters, ZWNJ, diacritics and case
 * do not matter), the exact entry when there is one, and the nearest names when there is not. Pure; client-safe. */
import { normalize } from '../search'
import type { NameGender } from '../../data/names/types'

/** what the search needs of an entry; the whole dataset never reaches the browser */
export interface NameIndexItem {
  slug: string
  name: string
  /** Latin spellings, the first one shown */
  latin: string[]
  variants: string[]
  meaning?: string
  gender?: NameGender
}

export const MAX_NAME_LENGTH = 40

/** one key per spelling: Arabic yeh and kaf, a ZWNJ or diacritics do not split a name; Latin is lower-cased */
export const nameKey = (s: string) => normalize(s).replace(/\s+/g, '')

/** a typed name, cleaned: letters, spaces and ZWNJ only, at most 40 characters; null when nothing is left */
export function parseNameQuery(raw: unknown): string | null {
  if (typeof raw !== 'string') return null
  const s = raw.normalize('NFC').replace(/[^\p{L}\p{M}\u200c ]+/gu, ' ').replace(/\s+/g, ' ').trim().slice(0, MAX_NAME_LENGTH).trim()
  return /\p{L}/u.test(s) ? s : null
}

const keysOf = (n: NameIndexItem) => [n.name, ...n.variants, ...n.latin].map(nameKey)

/** the entry whose name, variant or Latin spelling is exactly the query */
export function exactName(q: string, index: readonly NameIndexItem[]): NameIndexItem | undefined {
  const k = nameKey(q)
  return k ? index.find((n) => keysOf(n).includes(k)) : undefined
}

/** Levenshtein distance, two rows */
export function editDistance(a: string, b: string): number {
  if (a === b) return 0
  let prev = Array.from({ length: b.length + 1 }, (_, j) => j)
  for (let i = 1; i <= a.length; i++) {
    const cur = [i]
    for (let j = 1; j <= b.length; j++) cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1))
    prev = cur
  }
  return prev[b.length]
}

/** names to offer for a query: those starting with it, then containing it, then the closest spellings */
export function suggestNames(q: string, index: readonly NameIndexItem[], limit = 6): NameIndexItem[] {
  const k = nameKey(q)
  if (!k) return []
  const budget = Math.max(1, Math.floor(k.length / 3))
  const scored: { n: NameIndexItem; score: number }[] = []
  for (const n of index) {
    const keys = keysOf(n)
    let score = Infinity
    if (keys.includes(k)) score = 0
    else if (keys.some((x) => x.startsWith(k))) score = 1
    else if (k.length >= 2 && keys.some((x) => x.includes(k))) score = 2
    else {
      const d = Math.min(...keys.map((x) => editDistance(x, k)))
      if (d <= budget) score = 2 + d
    }
    if (score < Infinity) scored.push({ n, score })
  }
  return scored.sort((a, b) => a.score - b.score || a.n.name.length - b.n.name.length).slice(0, limit).map((s) => s.n)
}
