/* «راستش را بگو»: finding the curated entry a pasted sentence is nearest to, and the words around an entry (its
 * address, its card, its share text). Pure. The rule that matters: when nothing is near enough, the answer is
 * "not checked yet" and never a guess at a verdict. */
import { ENTRIES, VERDICTS, type Entry } from '../../data/rasti/entries'
import { plain, wordsOf } from '../khat/model'

export const rastiPath = (id: string) => `/rasti/${id}`
export const RASTI_SIZES = {
  story: { w: 1080, h: 1920, label: 'استوری' },
  post: { w: 1080, h: 1350, label: 'پست' },
  square: { w: 1080, h: 1080, label: 'مربع' },
  wide: { w: 1200, h: 630, label: 'پیوند' },
} as const
export type RastiSize = keyof typeof RASTI_SIZES
export const isRastiSize = (s: string): s is RastiSize => s in RASTI_SIZES
export const rastiCardPath = (id: string, size: RastiSize) => `/card/rasti/${id}/${size}`
export const getEntry = (id: string): Entry | undefined => ENTRIES.find((e) => e.id === id)

/** letters only, one spelling: «می‌خوانند» and «میخوانند» and «می خوانند» are the same */
export const squash = (s: string): string => wordsOf(s).map(plain).join('')

const bigrams = (s: string): Map<string, number> => {
  const m = new Map<string, number>()
  for (let i = 0; i < s.length - 1; i++) { const g = s.slice(i, i + 2); m.set(g, (m.get(g) ?? 0) + 1) }
  return m
}
/** 0 to 1: how much of the two texts is shared (Dice over letter pairs) */
export function similarity(a: string, b: string): number {
  if (a.length < 2 || b.length < 2) return 0
  const x = bigrams(a), y = bigrams(b)
  let hit = 0
  for (const [g, n] of x) hit += Math.min(n, y.get(g) ?? 0)
  return (2 * hit) / (a.length - 1 + (b.length - 1))
}

/** a sentence needs at least this many letters to be matched at all */
export const MIN_LETTERS = 10
/** nearest-entry threshold: below it the answer is «not checked yet» */
export const NEAR = 0.62

export type Match =
  | { kind: 'short' }
  | { kind: 'none' }
  | { kind: 'found'; entry: Entry; score: number; exact: boolean; others: { entry: Entry; score: number }[] }

/** What a pasted sentence is nearest to. «exact»: the pasted text sits inside one of the entry's forms or the other
 * way round (a half of a bayt, or the whole of it). */
export function match(input: string, entries: readonly Entry[] = ENTRIES): Match {
  const q = squash(input)
  if (q.length < MIN_LETTERS) return { kind: 'short' }
  const scored = entries.map((entry) => {
    let score = 0, exact = false
    const forms = [...entry.circulates, entry.circulates.join(' ')]
    for (const f of forms) {
      const s = squash(f)
      if (s.length >= MIN_LETTERS && (s.includes(q) || q.includes(s))) { score = 1; exact = true; break }
      score = Math.max(score, similarity(q, s))
    }
    return { entry, score, exact }
  }).sort((a, b) => b.score - a.score)
  const best = scored[0]
  if (!best || best.score < NEAR) return { kind: 'none' }
  return { kind: 'found', entry: best.entry, score: best.score, exact: best.exact, others: scored.slice(1).filter((s) => s.score >= NEAR).map(({ entry, score }) => ({ entry, score })) }
}

export const verdictLabel = (e: Pick<Entry, 'verdict'>) => VERDICTS[e.verdict].label
export const headline = (e: Entry) => `${e.circulates[0]}: ${verdictLabel(e)}`
/** the text that goes with a shared card */
export const shareText = (e: Entry, origin: string) => `«${e.circulates[0]}» (به نام ${e.person}): ${verdictLabel(e)}. ${e.summary} ${origin}${rastiPath(e.id)}`

/** a meta description of 120 to 155 characters, built from the entry's own summary */
export function descriptionOf(e: Entry): string {
  let d = e.summary
  for (const add of [' منبع‌ها و آنچه گشته‌ایم را ببین.', ` نسبت‌داده‌شده به ${e.person}.`, ' کارت درستی‌اش را هم بفرست.', ' هر جمله با منبع و حکم روشن.']) if (d.length < 120 && d.length + add.length <= 155) d += add
  if (d.length > 155) { d = d.slice(0, 154); d = `${d.slice(0, d.lastIndexOf(' '))}…` }
  return d
}
