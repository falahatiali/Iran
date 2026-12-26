/* «از راوی بپرس»: a member asks a question; the narrator answers by reading the passages of the site's own sourced
 * pages that fit it best, word for word, each with the page it stands on. The narrator never writes a sentence of
 * its own: the site's rule is that no machine states a fact (docs/ai.md). This file is the pure part: cutting a
 * question into words and ranking passages. The passages come from server/narrator/corpus.ts. */
import { normalize } from './search'

export const NARRATOR = { minChars: 4, maxChars: 200, answers: 3, perDay: 30, keep: 2000 } as const

export interface Passage {
  /** the page it stands on, with the section's anchor when there is one */
  href: string
  /** the page's name: «کوروش بزرگ» */
  page: string
  /** the section's heading, when the page has sections */
  heading?: string
  text: string
}
export interface NarratorAnswer { href: string; page: string; heading?: string; text: string }

/** words that say nothing about the subject of a question */
const STOP = new Set(['از', 'به', 'با', 'در', 'بر', 'را', 'که', 'و', 'یا', 'تا', 'هم', 'نیز', 'این', 'ان', 'یک', 'برای', 'چه', 'چی', 'چرا', 'چگونه', 'چطور', 'کی', 'کجا', 'کدام', 'ایا', 'است', 'بود', 'شد', 'کرد', 'هست', 'بوده', 'شده', 'کرده', 'می', 'ها', 'های', 'ی', 'ای', 'او', 'وی', 'اش', 'خود', 'دیگر', 'چند', 'بگو', 'درباره', 'کیست', 'چیست', 'کسی', 'بودند', 'شدند', 'کردند', 'دارد', 'داشت', 'the', 'of', 'and', 'who', 'what', 'was', 'is', 'how', 'why', 'did'])

/** a few words readers use for the same thing as the texts: each group counts as its first word */
const SAME: readonly (readonly string[])[] = [
  ['مرگ', 'مرد', 'مردن', 'درگذشت', 'درگذشته', 'وفات', 'کشته', 'فوت'],
  ['جنگ', 'نبرد', 'پیکار'],
  ['پایتخت', 'تختگاه'],
  ['ساخت', 'ساختن', 'بنا', 'بنیاد'],
  ['زن', 'همسر', 'شهبانو'],
  ['زاده', 'زادن', 'تولد', 'زادروز'],
]
const CANON = new Map(SAME.flatMap((g) => g.map((w) => [w, g[0]] as const)))

export const cleanQuestion = (raw: unknown): string | null => {
  if (typeof raw !== 'string') return null
  const q = raw.replace(/\s+/g, ' ').trim()
  return q.length >= NARRATOR.minChars && q.length <= NARRATOR.maxChars ? q : null
}

/** the words of a text, normalised, without punctuation; a question's words also lose the empty ones */
export function words(text: string, forQuery = false): string[] {
  const all = normalize(text).replace(/[^\p{L}\p{N} ]+/gu, ' ').split(' ').filter((w) => w.length > 1).map((w) => CANON.get(w) ?? w)
  return forQuery ? [...new Set(all.filter((w) => !STOP.has(w)))] : all
}

/** a question's word meets a passage's word when they are the same, or one continues the other («ساسانی» / «ساسانیان») */
const meets = (q: string, w: string) => q === w || (q.length >= 3 && w.length >= 3 && (w.startsWith(q) || q.startsWith(w)) && Math.abs(q.length - w.length) <= 3)

export interface Index { passages: readonly Passage[]; words: string[][]; head: string[][]; df: Map<string, number> }

export function buildIndex(passages: readonly Passage[]): Index {
  const ws = passages.map((p) => words(p.text))
  const head = passages.map((p) => words(`${p.page} ${p.heading ?? ''}`))
  const df = new Map<string, number>()
  ws.forEach((list, i) => { for (const w of new Set([...list, ...head[i]])) df.set(w, (df.get(w) ?? 0) + 1) })
  return { passages, words: ws, head, df }
}

/** The passages that fit the question best, at most `NARRATOR.answers`, at most two from one page. A passage must
 * meet at least half of the question's words (and at least one rare one), so an unrelated question gets nothing
 * rather than a guess. */
export function ask(index: Index, question: string): NarratorAnswer[] {
  const q = words(question, true)
  if (!q.length) return []
  const n = index.passages.length
  const idf = (w: string) => Math.log(1 + n / (1 + (index.df.get(w) ?? 0)))
  const scored: { i: number; score: number }[] = []
  for (let i = 0; i < n; i++) {
    let score = 0, met = 0
    for (const t of q) {
      const inText = index.words[i].filter((w) => meets(t, w)).length
      const inHead = index.head[i].some((w) => meets(t, w))
      if (!inText && !inHead) continue
      met++
      // a word in the page's name counts double; repeats in the text count less and less
      score += idf(t) * ((inText ? 1 + Math.log(inText) / 2 : 0) + (inHead ? 2 : 0))
    }
    if (met * 2 < q.length || score <= 0) continue
    // a short passage that says it plainly beats a long one that mentions it
    scored.push({ i, score: score * (met / q.length) / (1 + index.words[i].length / 400) })
  }
  scored.sort((a, b) => b.score - a.score || a.i - b.i)
  const out: NarratorAnswer[] = []
  const perPage = new Map<string, number>()
  for (const s of scored) {
    // a far weaker passage than the best one is filler, not an answer
    if (s.score < scored[0].score * 0.45) break
    const p = index.passages[s.i]
    const page = p.href.split('#')[0]
    if ((perPage.get(page) ?? 0) >= 2) continue
    perPage.set(page, (perPage.get(page) ?? 0) + 1)
    out.push({ href: p.href, page: p.page, heading: p.heading, text: p.text })
    if (out.length >= NARRATOR.answers) break
  }
  return out
}
