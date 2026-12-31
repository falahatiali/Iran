/* One line about a place just answered, from this site's own data (src/data/mapgame/facts.ts, a chunk of its own).
 * The words around the record are fixed; nothing is added to what the record says. */
import { fa } from '../format'
import type { Question } from './round'

export interface FactData {
  PROVINCE_FACTS: Readonly<Record<string, string>>
  CITY_FACTS: Readonly<Record<string, readonly [number, string]>>
}
export interface Fact { text: string; href: string }

/** `name`: the town the line is about (for a county: its centre); `city`: the slug of that town's page, if it has one */
export function factLine(q: Pick<Question, 'type' | 'slug' | 'fake'>, name: string, city: string | undefined, data: FactData): Fact | null {
  if (q.fake) return null
  if (q.type === 'province') {
    const line = data.PROVINCE_FACTS[q.slug]
    return line ? { text: `استان ${name}: ${line}`, href: `/province/${q.slug}` } : null
  }
  const rec = city ? data.CITY_FACTS[city] : undefined
  if (!rec) return null
  const [n, site] = rec
  const text = n === 1
    ? `${name}: «${site}» در این شهر یا پیرامونش، در فهرست آثار ملی ایران ثبت شده است.`
    : `${name}: در این شهر و پیرامونش ${fa(n)} اثر ثبت ملی می‌شناسیم، مانند «${site}».`
  return { text, href: `/city/${city}` }
}
