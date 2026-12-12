import { META_MAX, META_MIN } from '../../lib/persianStyle/meta'
import type { Inscription } from './index'

/** A meta description of 120–155 characters from the entry: name, place and time, then whole sentences that fit. */
export function inscriptionDescription(i: Inscription): string {
  const sentences = i.text.join(' ').split(/(?<=[.؟!])\s+/)
  const fits = (s: string) => s.length >= META_MIN && s.length <= META_MAX
  const heads = [`${i.name}، ${i.where}، ${i.when}: `, `${i.name}، ${i.when}: `, `${i.name}: `]
  const candidates: string[] = []
  for (const head of heads) for (let from = 0; from < sentences.length; from++) for (let n = sentences.length - from; n >= 1; n--) {
    candidates.push(head + sentences.slice(from, from + n).join(' '))
  }
  return candidates.find(fits) ?? ''
}
