/** Search over the slim city index (public/data/cities-index.json, built by scripts/cities-dataset.py).
 * Persian-aware: Arabic yeh and kaf, ZWNJ vs space, Persian/Arabic digits, and small typos (one edit for 4+ letters). */
import { normalize } from '../search'

/** [slug, name, latin, province, qid, lat, lon, pop, sites, alts?] */
export type CityIndexRow = [string, string, string, string | null, number, number | null, number | null, number | null, number, string[]?]

const squash = (s: string) => normalize(s).replace(/[\s\u200C-]+/g, '')

function editDistanceAtMost1(a: string, b: string): boolean {
  if (a === b) return true
  if (Math.abs(a.length - b.length) > 1) return false
  let i = 0, j = 0, edits = 0
  while (i < a.length && j < b.length) {
    if (a[i] === b[j]) { i++; j++; continue }
    if (++edits > 1) return false
    if (a.length > b.length) i++
    else if (b.length > a.length) j++
    else { i++; j++ }
  }
  return edits + (a.length - i) + (b.length - j) <= 1
}

export interface CityHit { slug: string; name: string; latin: string; province: string | null; pop: number | null; score: number }

export function searchCities(rows: readonly CityIndexRow[], query: string, limit = 12): CityHit[] {
  const q = squash(query)
  if (q.length < 1) return []
  const hits: CityHit[] = []
  for (const [slug, name, latin, province, , , , pop, , alts] of rows) {
    const names = [name, latin, ...(alts ?? [])].map(squash)
    let score = 0
    for (const n of names) {
      if (!n) continue
      if (n === q) score = Math.max(score, 100)
      else if (n.startsWith(q)) score = Math.max(score, 70)
      else if (n.includes(q)) score = Math.max(score, 40)
      else if (q.length >= 4 && editDistanceAtMost1(n, q)) score = Math.max(score, 25)
    }
    if (slug === q) score = Math.max(score, 100)
    if (score) hits.push({ slug, name, latin, province, pop, score: score + Math.min(9, Math.log10((pop ?? 0) + 1)) })
  }
  return hits.sort((a, b) => b.score - a.score || a.name.localeCompare(b.name, 'fa')).slice(0, limit)
}
