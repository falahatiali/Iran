/** Pure helpers for the Shahnameh book reader («کتاب‌خوان»): flat bayt list, the window of bayts on stage, glossary marks, resume position. */
import type { StoryPoemText } from '../data/shahnameh/poems/types'
import type { StoryPoemCommentary, VerseNote } from '../data/shahnameh/commentary/types'

export interface ReaderBayt {
  /** index in the whole story, from 0 */
  i: number
  /** the key commentary notes use: «ganjoorId:n» */
  key: string
  /** the in-page anchor, «v-ganjoorId-n» */
  anchor: string
  n: number
  a: string
  b: string
  scene: number
  note?: VerseNote
}

export interface ReaderScene {
  index: number
  ganjoorId: number
  title: string
  url: string
  from: number
  to: number
  /** index of its first bayt in the flat list */
  start: number
  count: number
}

export function sceneName(title: string): string {
  return title.replace(/^بخش\s+[\d۰-۹]+\s*[-–]\s*/, '').replace(/^بخش\s+[\d۰-۹]+\s*/, '')
}

export function flattenPoem(poem: StoryPoemText, commentary: StoryPoemCommentary): { bayts: ReaderBayt[]; scenes: ReaderScene[] } {
  const bayts: ReaderBayt[] = []
  const scenes: ReaderScene[] = []
  poem.poems.forEach((p, si) => {
    scenes.push({ index: si, ganjoorId: p.ganjoorId, title: sceneName(p.title), url: p.url, from: p.range.from, to: p.range.to, start: bayts.length, count: p.couplets.length })
    for (const c of p.couplets) {
      const key = `${p.ganjoorId}:${c.n}`
      bayts.push({ i: bayts.length, key, anchor: `v-${p.ganjoorId}-${c.n}`, n: c.n, a: c.a, b: c.b, scene: si, note: commentary.notes[key] })
    }
  })
  return { bayts, scenes }
}

/** Where a «#read-…» or «#v-…» hash points, as a bayt index (0 when it points nowhere). */
export function indexFromHash(hash: string, bayts: readonly ReaderBayt[]): number {
  let id = hash.replace(/^#/, '')
  try { id = decodeURIComponent(id) } catch { /* raw */ }
  const m = /^(?:read|v)-(\d+)-(\d+)$/.exec(id)
  if (!m) return 0
  const anchor = `v-${m[1]}-${m[2]}`
  const at = bayts.findIndex((b) => b.anchor === anchor)
  return at < 0 ? 0 : at
}

export const isReadHash = (hash: string) => /^#read(?:-\d+-\d+)?$/.test(hash)

export const readHash = (b: Pick<ReaderBayt, 'anchor'>) => `#read-${b.anchor.slice(2)}`

/** Offsets of the bayts drawn around the current one, nearest first. */
export function windowIndexes(current: number, total: number, radius: number): number[] {
  const out: number[] = []
  for (let d = -radius; d <= radius; d++) {
    const i = current + d
    if (i >= 0 && i < total) out.push(i)
  }
  return out
}

export const clampIndex = (i: number, total: number) => (total <= 0 ? 0 : Math.min(total - 1, Math.max(0, Math.round(i))))

/** Index of the scene a bayt belongs to. */
export function sceneOf(scenes: readonly ReaderScene[], index: number): ReaderScene | undefined {
  let lo = 0, hi = scenes.length - 1, hit: ReaderScene | undefined
  while (lo <= hi) {
    const mid = (lo + hi) >> 1
    if (scenes[mid].start <= index) { hit = scenes[mid]; lo = mid + 1 } else hi = mid - 1
  }
  return hit
}

const MARKS = /[\u064B-\u065F\u0670\u0640]|\u200C|\u200D/g
/** Persian text with vowel marks and half-spaces stripped and Arabic letter forms unified, for matching words in verses. */
export function plainFa(s: string): string {
  return s.replace(MARKS, '').replace(/ي/g, 'ی').replace(/ك/g, 'ک').replace(/\s+/g, ' ').trim()
}

export interface Piece { text: string; word?: number }

/** Splits a hemistich into plain pieces and pieces that are a glossary word (index into `words`); the longest word wins. */
export function markWords(text: string, words: readonly string[]): Piece[] {
  if (words.length === 0) return [{ text }]
  // work on the original string; map each plain character back to its original position
  const plain: string[] = []
  const at: number[] = []
  const chars = Array.from(text)
  let pos = 0
  for (const ch of chars) {
    const p = /\s/.test(ch) ? ' ' : plainFa(ch)
    if (p) { plain.push(p); at.push(pos) }
    pos += ch.length
  }
  const hay = plain.join('')
  const order = words.map((w, i) => ({ w: plainFa(w), i })).filter((x) => x.w.length > 1).sort((x, y) => y.w.length - x.w.length)
  const spans: { s: number; e: number; word: number }[] = []
  for (const { w, i } of order) {
    let from = 0
    for (;;) {
      const s = hay.indexOf(w, from)
      if (s < 0) break
      const e = s + w.length
      const startsWord = s === 0 || hay[s - 1] === ' '
      const endsWord = e === hay.length || hay[e] === ' ' || w.length > 3
      if (startsWord && endsWord && !spans.some((x) => s < x.e && e > x.s)) spans.push({ s, e, word: i })
      from = s + 1
    }
  }
  if (spans.length === 0) return [{ text }]
  spans.sort((x, y) => x.s - y.s)
  const out: Piece[] = []
  let last = 0
  for (const sp of spans) {
    const a = at[sp.s]
    const b = sp.e < at.length ? at[sp.e] : text.length
    if (a > last) out.push({ text: text.slice(last, a) })
    out.push({ text: text.slice(a, b).replace(/\s+$/, ''), word: sp.word })
    last = a + text.slice(a, b).replace(/\s+$/, '').length
  }
  if (last < text.length) out.push({ text: text.slice(last) })
  return out
}

/* ---- resume position ---- */
export const POS_STORAGE_KEY = 'iiraan.shahnameh.pos.v1'
export interface PosStorage { getItem(k: string): string | null; setItem(k: string, v: string): void }

export function loadPositions(s: PosStorage | undefined | null): Record<string, string> {
  try {
    const raw = s?.getItem(POS_STORAGE_KEY)
    const o = raw ? JSON.parse(raw) : null
    if (!o || typeof o !== 'object') return {}
    const out: Record<string, string> = {}
    for (const [k, v] of Object.entries(o as Record<string, unknown>)) if (typeof v === 'string' && /^\d+:\d+$/.test(v)) out[k] = v
    return out
  } catch { return {} }
}

export function savePosition(s: PosStorage | undefined | null, slug: string, key: string) {
  try {
    const all = loadPositions(s)
    all[slug] = key
    s?.setItem(POS_STORAGE_KEY, JSON.stringify(all))
  } catch { /* private mode: nothing is remembered */ }
}

export function indexFromKey(key: string | undefined, bayts: readonly ReaderBayt[]): number {
  if (!key) return -1
  return bayts.findIndex((b) => b.key === key)
}

/** Share of the story read, 0..1, counting the current bayt. */
export const storyProgress = (current: number, total: number) => (total <= 0 || current < 0 ? 0 : Math.min(1, (current + 1) / total))
