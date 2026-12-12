import { META_MAX, META_MIN } from '../../lib/persianStyle/meta'
import type { HeritageSite } from './types'

/** A meta description built from the entry's own words: name and place, optionally the period, then whole sentences,
 * the first combination that fits a search result (120–155 characters). */
export function heritageDescription(h: HeritageSite): string {
  const head = `${h.name}${h.provinces.length ? ` در ${h.provinces.join(' و ')}` : ''}: `
  const sentences = h.text.join(' ').split(/(?<=[.؟!])\s+/)
  const fits = (s: string) => s.length >= META_MIN && s.length <= META_MAX
  for (const prefix of [head, `${head}${h.period}. `]) {
    for (let n = 1; n <= sentences.length; n++) {
      const d = prefix + sentences.slice(0, n).join(' ')
      if (fits(d)) return d
    }
  }
  // a sentence alone is too long or too short: the entry's last sentences, then the head with the period
  for (const prefix of [head, `${h.name}: `]) {
    for (let i = 0; i < sentences.length; i++) {
      const d = `${prefix}${sentences.slice(i).join(' ')}`
      if (fits(d)) return d
    }
  }
  return ''
}
