import { META_MAX, META_MIN } from '../../lib/persianStyle/meta'
import type { Period } from './index'

/** A meta description of 120–155 characters: the period, its sentence, then the panel titles. */
export function periodDescription(p: Period): string {
  const titles = p.panels.map((x) => x.title).join('، ')
  const fits = (s: string) => s.length >= META_MIN && s.length <= META_MAX
  const candidates = [
    `${p.name} (${p.span}): ${p.lede} در این صفحه: ${titles}.`,
    `${p.name}: ${p.lede} در این صفحه: ${titles}.`,
    `${p.name}: ${p.lede}`,
    `${p.name} (${p.span}): ${p.lede}`,
    `زندگی مردم در ${p.name} (${p.span}): ${p.lede}`,
    `زندگی روزمرهٔ مردم در ${p.name}: ${p.lede} با منبع، از «روزگار مردم».`,
  ]
  return candidates.find(fits) ?? ''
}
