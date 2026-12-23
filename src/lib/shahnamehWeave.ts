/* «تار و پود»: a story of the Shahnameh laid out as a carpet, one knot per bayt.
 * Everything here reads the poem text the site already holds (Ganjoor, Moscow edition); nothing is retyped,
 * so a count shown on the page is always a count of the verses themselves. */
import type { StoryPoemText } from '../data/shahnameh/poems/types'

export interface Knot {
  /** 1-based position of the bayt in the whole story */
  i: number
  /** 1-based number of the part (بخش) */
  part: number
  ganjoorId: number
  /** number of the bayt inside its part */
  n: number
  a: string
  b: string
  words: string[]
}

/** One spelling for comparing: Arabic ي/ك become Persian ی/ک, vowel marks and tatweel go. */
export function plainWord(text: string): string {
  return text
    .replace(/[يى]/g, 'ی')
    .replace(/ك/g, 'ک')
    .replace(/ـ/g, '')
    .replace(/\p{M}/gu, '')
}

/** The separate words of a line. A half-space splits too, so «ژنده‌رزم» is «ژنده» and «رزم». */
export function wordsOf(text: string): string[] {
  return plainWord(text).replace(/\u200c/g, ' ').match(/\p{L}+/gu) ?? []
}

export function weave(poem: StoryPoemText): Knot[] {
  const knots: Knot[] = []
  poem.poems.forEach((section, at) => {
    for (const c of section.couplets) {
      knots.push({ i: knots.length + 1, part: at + 1, ganjoorId: section.ganjoorId, n: c.n, a: c.a, b: c.b, words: wordsOf(`${c.a} ${c.b}`) })
    }
  })
  return knots
}

/** Positions (1-based) of the bayts that hold every one of the words, each as a separate word. */
export function knotsWith(knots: Knot[], query: string[]): number[] {
  const want = [...new Set(query.flatMap(wordsOf))]
  if (want.length === 0) return []
  return knots.filter((k) => want.every((w) => k.words.includes(w))).map((k) => k.i)
}

/** How many times the word itself stands in the story (a bayt can hold it twice). */
export function countWord(knots: Knot[], word: string): number {
  const [w] = wordsOf(word)
  if (!w) return 0
  let total = 0
  for (const k of knots) for (const x of k.words) if (x === w) total += 1
  return total
}

/** The longest run of bayts between two neighbouring hits, and the hit it ends on. */
export function longestGap(hits: number[]): { between: number; from: number; to: number } | null {
  let best: { between: number; from: number; to: number } | null = null
  for (let k = 1; k < hits.length; k += 1) {
    const between = hits[k] - hits[k - 1] - 1
    if (!best || between > best.between) best = { between, from: hits[k - 1], to: hits[k] }
  }
  return best
}

export function knotAt(knots: Knot[], ganjoorId: number, n: number): Knot | undefined {
  return knots.find((k) => k.ganjoorId === ganjoorId && k.n === n)
}
