import { META_MAX, META_MIN } from '../../lib/persianStyle/meta'
import type { Word } from './types'

/** «واژه» یعنی چه؟ A meta description of 120–155 characters: the word and its sentences, padded with where it appears. */
export function wordDescription(w: Word): string {
  const sentences = [w.meaning, ...w.more.flatMap((m) => m.split(/(?<=[.؟!])\s+/))]
  const where = w.see.length ? ` در صفحهٔ ${w.see.map((s) => s.label).join(' و ')} می‌آید.` : ''
  const tail = ' از واژه‌نامهٔ ساده و منبع‌دار تاریخ ایران.'
  const fits = (s: string) => s.length >= META_MIN && s.length <= META_MAX
  const candidates: string[] = []
  for (let n = sentences.length; n >= 1; n--) {
    const body = `${w.term} یعنی: ${sentences.slice(0, n).join(' ')}`
    candidates.push(body, body + where, body + tail, body + where + tail)
  }
  return candidates.find(fits) ?? ''
}
