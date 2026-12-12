import { META_MAX, META_MIN } from '../../lib/persianStyle/meta'
import type { DoorEntry } from './types'

const FILLERS = ['', ' هر گفته منبع دارد.', ' با منبع و مرجع.']

/** A meta description of 120–155 characters from the entry: its name, then whole sentences that fit. */
export function entryDescription(e: DoorEntry): string {
  const sentences = [e.line, ...[...e.text, e.debate ?? ''].join(' ').split(/(?<=[.؟!])\s+/)].map((s) => s.trim()).filter(Boolean)
  const fits = (s: string) => s.length >= META_MIN && s.length <= META_MAX
  const head = `${e.name}: `
  for (const fill of FILLERS) for (let from = 0; from < sentences.length; from++) for (let n = sentences.length - from; n >= 1; n--) {
    const c = head + sentences.slice(from, from + n).join(' ') + fill
    if (fits(c)) return c
  }
  return ''
}
