import { META_MAX, META_MIN } from '../../lib/persianStyle/meta'
import type { Woman } from './types'

/** A meta description of 120–155 characters: the name, the role, then the entry's sentences that fit. */
export function womanDescription(w: Woman): string {
  const sentences = w.text.join(' ').split(/(?<=[.؟!])\s+/)
  const fits = (s: string) => s.length >= META_MIN && s.length <= META_MAX
  const suffix = ' از «بانوان ایران‌زمین».'
  const candidates: string[] = []
  for (const head of [`${w.name}، ${w.role}${w.years ? ` (${w.years})` : ''}: `, `${w.name}، ${w.role}: `, `${w.name}: `]) {
    for (let from = 0; from < sentences.length; from++) for (let n = sentences.length - from; n >= 1; n--) {
      const body = head + sentences.slice(from, from + n).join(' ')
      candidates.push(body, body + suffix)
    }
  }
  return candidates.find(fits) ?? ''
}
