/* The story of a day for «ایران در یک دقیقه»: the leaf of that day (server/today/leaf.ts) told in frames
 * (lib/minute/model.ts). Server only; built once per day and Solar Hijri year. */
import { tehranToday } from '../../data/festivals/upcoming'
import { parseKey } from '../../lib/birthday/date'
import { MINUTE_KEY, storyOf, type Story } from '../../lib/minute/model'
import { buildLeaf } from '../today/leaf'

const cache = new Map<string, Story>()

/** null when the key is not a day of the year, or the day has no leaf */
export function storyFor(key: unknown, jy = tehranToday(new Date()).y): Story | null {
  if (typeof key !== 'string' || !MINUTE_KEY.test(key)) return null
  const md = parseKey(key)
  if (!md) return null
  const id = `${jy}:${key}`
  let s = cache.get(id)
  if (!s) {
    try { s = storyOf(buildLeaf(md, jy)) } catch { return null }
    if (cache.size > 800) cache.clear()
    cache.set(id, s)
  }
  return s
}
export const storyYear = () => tehranToday(new Date()).y
