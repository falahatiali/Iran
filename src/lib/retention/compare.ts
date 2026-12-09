/* «تولدهای ما»: two to five birthdays side by side. Everything lives in the link the reader builds (a first name or a
 * nickname, and a Solar Hijri day and month: never a year); the server stores none of it. Pure. */
import { keyOf, parseKey } from '../birthday/date'
import type { Cited } from '../birthday/types'
import type { TwinMatch } from './twin'

export const COMPARE_MIN = 2
export const COMPARE_MAX = 5
export const NAME_MAX = 20

export interface ComparePerson { name: string; m: number; d: number }

/** A birthday's best few sourced things: what a compare column shows and what a birthday reminder sends. */
export interface DayHighlights {
  key: string
  labels: { jalali: string; gregorian: string }
  /** the day's own sourced entries (or the nearest ones), the first few */
  match: 'exact' | 'near' | 'month' | 'none'
  events: { id: string; y: number; title: string; page: string; href: string; sources: Cited[] }[]
  festival: { slug: string; name: string } | null
  twin: Pick<TwinMatch, 'id' | 'name' | 'role' | 'match'> | null
}

export interface CompareColumn extends DayHighlights { name: string }

/** A name as it may appear on the page and in the link: no control or direction marks, no separators, short.
 * The zero-width non-joiner stays: Persian spelling needs it («علی‌رضا»). */
export function cleanName(raw: unknown): string {
  return String(raw ?? '').replace(/(?!\u200C)[\p{Cc}\p{Cf}|~]/gu, '').replace(/\s+/g, ' ').trim().slice(0, NAME_MAX).trim()
}

/** `علی~07-15|مامان~01-03` → people; null unless `min` (2 for a comparison; 1 for a form started from one's own
 * birthday) to 5 valid ones. A missing name becomes «نفر n». */
export function parseCompare(raw: unknown, min = COMPARE_MIN): ComparePerson[] | null {
  if (typeof raw !== 'string' || raw.length > 400) return null
  const parts = raw.split('|')
  if (parts.length < min || parts.length > COMPARE_MAX) return null
  const out: ComparePerson[] = []
  for (const [i, part] of parts.entries()) {
    const at = part.lastIndexOf('~')
    const md = parseKey(at < 0 ? part : part.slice(at + 1))
    if (!md) return null
    out.push({ name: cleanName(at < 0 ? '' : part.slice(0, at)) || `نفر ${i + 1}`, ...md })
  }
  return out
}

export const serializeCompare = (people: readonly ComparePerson[]) => people.map((p) => `${cleanName(p.name)}~${keyOf(p)}`).join('|')
export const comparePath = (people: readonly ComparePerson[]) => `/birthday/compare?p=${encodeURIComponent(serializeCompare(people))}`
