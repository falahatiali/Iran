/** Meta descriptions built from a page's own text: whole sentences only, fitted to what a search result shows uncut
 * (src/lib/persianStyle/meta.ts). Nothing is invented here; callers pass sentences drawn from the page. */
import { META_MAX, META_MIN } from './persianStyle/meta'

/** A sentence that is used if it fits. */
type Fixed = string
/** Text that adapts to the room left, e.g. a quotation cut at a clause boundary; null when it cannot fit. */
type Flexible = (room: number) => string | null
/** A sentence (or flexible text) added only while the description is still shorter than META_MIN. */
interface Filler { fill: string | Flexible }
export type Part = Fixed | Flexible | Filler | false | null | undefined

/** a closing «» or () ends a sentence only after its own end mark */
const SENTENCE_END = /[.!؟?][»)]?$/
const sentence = (s: string) => {
  const t = s.replace(/\s+/g, ' ').trim()
  return !t || SENTENCE_END.test(t) ? t : `${t}.`
}
const size = (picked: (string | null)[]) => picked.filter(Boolean).join(' ').length

/** Fixed sentences first (in order, each if it fits), then flexible ones in the room left, then fillers up to META_MIN. */
export function composeDescription(...parts: Part[]): string {
  const list = parts.filter((p): p is Fixed | Flexible | Filler => !!p)
  const picked: (string | null)[] = list.map(() => null)
  const tryPut = (i: number, text: string | null) => {
    const t = text && sentence(text)
    if (!t) return
    const before = picked[i]
    picked[i] = t
    if (size(picked) > META_MAX) picked[i] = before
  }
  const room = () => META_MAX - size(picked) - (size(picked) ? 1 : 0)
  list.forEach((p, i) => { if (typeof p === 'string') tryPut(i, p) })
  list.forEach((p, i) => { if (typeof p === 'function') tryPut(i, p(room())) })
  list.forEach((p, i) => { if (typeof p === 'object' && size(picked) < META_MIN) tryPut(i, typeof p.fill === 'string' ? p.fill : p.fill(room())) })
  return picked.filter(Boolean).join(' ')
}

/** The first of `options` that fits the room: a long sentence with shorter fallbacks. */
export const firstFitting = (...options: (string | false | null | undefined)[]): Flexible => (room) =>
  options.map((o) => (o ? sentence(o) : '')).find((o) => o && o.length <= room) ?? null

/** Splits prose into sentences (a dot inside a date abbreviation such as «پ.م.» is not a sentence end). */
export function sentences(text: string | undefined | null): string[] {
  if (!text) return []
  const out: string[] = []
  let from = 0
  for (const m of text.matchAll(/[.!؟?](?=\s|$)/g)) {
    const head = text.slice(0, m.index)
    if (m[0] === '.' && /(^|[\s(])(پ\.م|ق\.م|ه\.ق|ه\.ش|[مقشح]|ج|ص|BCE?|CE|AD|c|ca)$/.test(head)) continue
    out.push(text.slice(from, m.index + 1).trim())
    from = m.index + 1
  }
  const rest = text.slice(from).trim()
  if (rest) out.push(rest)
  return out.filter(Boolean)
}

/** The longest opening of `text` that ends at a clause boundary and fits `room` once wrapped in «», e.g. the first
 * clause of a Golestan story; at least `minWords` words, or null. */
export function quotedOpening(text: string, room: number, minWords = 4): string | null {
  const t = text.replace(/\s+/g, ' ').trim()
  const ends = [...t.matchAll(/[،؛:.!؟](?=\s|$)/g)].map((m) => m.index).concat(t.length)
  let best: string | null = null
  for (const end of ends) {
    const cut = t.slice(0, end).replace(/[\s،؛:.!؟]+$/, '')
    if (cut.length + 2 > room) break
    if (cut.split(' ').length >= minWords) best = cut
  }
  return best && `«${best}»`
}

/** Clauses of one long sentence joined by «؛», shortened to the first ones that fit `room` (a «؛» joins independent clauses). */
export function leadingClauses(text: string, room: number): string | null {
  const parts = text.replace(/\s+/g, ' ').trim().replace(/[.!؟]$/, '').split('؛ ')
  let out = ''
  for (const p of parts) {
    const next = out ? `${out}؛ ${p}` : p
    if (next.length + 1 > room) break
    out = next
  }
  return out ? `${out}.` : null
}

/** As many of `items` as fit the room, in order, after `lead` and before `tail`: a Persian list («الف، ب و ج») or,
 * with `sep`, items joined by it; null when not one fits. */
export const listFitting = (lead: string, items: readonly string[], { sep, tail = '' }: { sep?: string; tail?: string } = {}): Flexible => (room) => {
  let best: string | null = null
  for (let n = 1; n <= items.length; n++) {
    const shown = items.slice(0, n)
    const list = sep || n === 1 ? shown.join(sep ?? '') : `${shown.slice(0, -1).join('، ')} و ${shown[n - 1]}`
    const text = sentence(`${lead}${list}${tail}`)
    if (text.length > room) break
    best = text
  }
  return best
}

/** `text` whole if it fits the room, else its leading «؛» clauses that do. */
export const wholeOrLeading = (text: string): Flexible => (room) => {
  const t = sentence(text)
  return t.length <= room ? t : leadingClauses(text, room)
}

/** `text` whole if it fits the room, else its longest run of opening sentences, else its leading «؛» clauses. */
export const opening = (text: string): Flexible => (room) => {
  const all = sentences(text)
  for (let n = all.length; n > 0; n--) {
    const t = sentence(all.slice(0, n).join(' '))
    if (t.length <= room) return t
  }
  return leadingClauses(text, room)
}
