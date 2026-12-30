/* «خط‌خوان»: reading one written line of an old manuscript a day. Pure: comparing what the reader typed with the
 * verse (tolerant of the many ways Persian is typed), choosing the day's line, and the archive of past days.
 * The images and their credit are in src/data/khat-khan; the answer is read from the site's own Divan of Hafez. */
import { dayNumber } from '../replay/engine'

/** the first day of the series: the first line is shown that day, the next the day after */
export const LAUNCH = '2026-12-31'

const MARKS = /\p{Mn}|\u0640/gu
const LETTER: Record<string, string> = { '\u064A': '\u06CC', '\u0649': '\u06CC', '\u0626': '\u06CC', '\u0643': '\u06A9', '\u0629': '\u0647', '\u06C0': '\u0647', '\u06D5': '\u0647', '\u0623': '\u0627', '\u0625': '\u0627', '\u0671': '\u0627', '\u0622': '\u0627', '\u0624': '\u0648' }
const LETTERS = new RegExp(`[${Object.keys(LETTER).join('')}]`, 'g')
const DIGITS = /[۰-۹٠-٩]/g

/** a word in its plainest form: no vowel marks, one kind of yeh/kaf/heh/alef, no ZWNJ or punctuation */
export function plain(word: string): string {
  return word.normalize('NFKC').replace(MARKS, '').replace(LETTERS, (c) => LETTER[c]).replace(DIGITS, '').replace(/\u200C|\u200D|\u200E|\u200F|\s/g, '').replace(/[«»"'()[\]{}،؛؟,.;:!?…\-–—ـ]/g, '')
}

/** the words of a verse or of a typed line, split at spaces and punctuation, never inside a word joined by ZWNJ */
export const wordsOf = (s: string): string[] => s.normalize('NFKC').replace(/[،؛؟,.;:!?«»"()[\]…\-–—]/g, ' ').split(/\s+/).map((w) => w.trim()).filter((w) => plain(w))

function distance(a: string, b: string): number {
  const prev = Array.from({ length: b.length + 1 }, (_, j) => j)
  for (let i = 1; i <= a.length; i++) {
    let diag = prev[0]; prev[0] = i
    for (let j = 1; j <= b.length; j++) {
      const up = prev[j]
      prev[j] = Math.min(prev[j] + 1, prev[j - 1] + 1, diag + (a[i - 1] === b[j - 1] ? 0 : 1))
      diag = up
    }
  }
  return prev[b.length]
}

export type Verdict = 'exact' | 'close' | 'different' | 'empty'
export interface Check {
  verdict: Verdict
  /** the verse's words that the reader's line lacks or has otherwise (in the verse's own spelling) */
  missed: string[]
}

/** Exact: the same letters once spaces and ZWNJ are ignored. Close: a few letters off in all, or at most one word
 * wrong. Otherwise different. `missed` lists the verse words not found among the typed words (best match by order). */
export function check(typed: string, verse: string): Check {
  const vw = wordsOf(verse)
  const part = (w: string) => w.split(/\u200C/).map(plain).filter(Boolean)
  const a = wordsOf(typed).flatMap(part)
  const b: string[] = [], owner: number[] = []
  vw.forEach((w, i) => part(w).forEach((p) => { b.push(p); owner.push(i) }))
  if (!a.length) return { verdict: 'empty', missed: [] }
  const sa = a.join(''), sb = b.join('')
  if (sa === sb) return { verdict: 'exact', missed: [] }
  // longest common subsequence of the pieces, to see which verse words are not matched
  const n = a.length, m = b.length
  const L = Array.from({ length: n + 1 }, () => new Array<number>(m + 1).fill(0))
  for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) L[i][j] = a[i] === b[j] ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1])
  const bad = new Set<number>(b.map((_, j) => j))
  for (let i = 0, j = 0; i < n && j < m;) { if (a[i] === b[j]) { bad.delete(j); i++; j++ } else if (L[i + 1][j] >= L[i][j + 1]) i++; else j++ }
  const missed = vw.filter((_, w) => [...bad].some((j) => owner[j] === w))
  const close = distance(sa, sb) <= Math.max(2, Math.floor(sb.length * 0.12)) || missed.length <= 1
  return { verdict: close ? 'close' : 'different', missed }
}

/** days since the launch day (negative before it) */
export const daysSince = (todayIso: string, launch = LAUNCH): number | null => {
  const a = dayNumber(todayIso), b = dayNumber(launch)
  return a === null || b === null ? null : a - b
}
/** the index into the ordered lines that a given day shows; days before the launch show the first line */
export const lineOfDay = (n: number, count: number): number => (count > 0 ? ((Math.max(0, n) % count) + count) % count : 0)
/** the indices of the days gone by, newest first: today's first, back to the launch (at most `count` of them: then the cycle repeats) */
export const archive = (n: number, count: number): number[] => Array.from({ length: Math.min(Math.max(n, 0) + 1, count) }, (_, k) => lineOfDay(Math.max(n, 0) - k, count))
