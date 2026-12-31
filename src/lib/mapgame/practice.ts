/* Rounds that are not drawn by chance: the make-up round built from what was missed, the ten questions of the day,
 * and a round shared with a friend. All are practice for the public table. */
import { mulberry32, shuffle } from '../play/rng'
import { makeRound, type Question } from './round'

export interface Spot { id: string; x: number; y: number; province: string }
export type Spots = Readonly<Record<Question['type'], readonly Spot[]>>

/** «اشتباه‌هایم را جبران کنم»: every missed place, then the places nearest to each (for a county, town or village:
 * the nearest in its own province), in turn, until there are `n`. Mixed, so the missed ones do not come first. */
export function makeupRound(missed: readonly Question[], spots: Spots, n: number, random: () => number = Math.random): Question[] {
  const out: Question[] = [], seen = new Set<string>()
  const add = (type: Question['type'], slug: string) => { const k = `${type}:${slug}`; if (!seen.has(k) && out.length < n) { seen.add(k); out.push({ type, slug }) } }
  const real = missed.filter((q) => !q.fake && spots[q.type].some((s) => s.id === q.slug))
  for (const q of real) add(q.type, q.slug)
  const near = real.map((q) => {
    const me = spots[q.type].find((s) => s.id === q.slug)!
    const local = q.type === 'county' || q.type === 'town' || q.type === 'village'
    return spots[q.type].filter((s) => s.id !== me.id && (!local || s.province === me.province))
      .sort((a, b) => Math.hypot(a.x - me.x, a.y - me.y) - Math.hypot(b.x - me.x, b.y - me.y)).slice(0, n)
  })
  for (let i = 0; i < n && out.length < n; i++) real.forEach((q, k) => { if (near[k][i]) add(q.type, near[k][i].id) })
  return shuffle(out, random)
}

/** a round anyone can draw again from its number: five provinces and five big cities */
export const seededRound = (seed: number, provinces: readonly string[], cities: readonly string[]): Question[] => makeRound('mix', provinces, cities, mulberry32(seed))

export const MAX_SEED = 2 ** 31 - 1
/** a seed from a link: a whole number in range, else null */
export function parseSeed(raw: string | null | undefined): number | null {
  if (!raw || !/^\d{1,10}$/.test(raw)) return null
  const n = Number(raw)
  return n >= 1 && n <= MAX_SEED ? n : null
}
/** a result as it travels in a link and a share text: one character for each question, 1 found at the first tap */
export const toBits = (results: readonly boolean[]) => results.map((r) => (r ? '1' : '0')).join('')
export function parseBits(raw: string | null | undefined, length: number): boolean[] | null {
  return raw && raw.length === length && /^[01]+$/.test(raw) ? [...raw].map((c) => c === '1') : null
}
/** the squares of a share text: they say how it went and nothing about which places were asked */
export const squares = (results: readonly boolean[]) => results.map((r) => (r ? '🟩' : '🟥')).join('')

/** the two results of a shared round, for the end screen */
export function compare(mine: readonly boolean[], theirs: readonly boolean[]): { me: number; them: number; verdict: 'won' | 'lost' | 'tie' } {
  const me = mine.filter(Boolean).length, them = theirs.filter(Boolean).length
  return { me, them, verdict: me > them ? 'won' : me < them ? 'lost' : 'tie' }
}
