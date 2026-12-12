/* Server function for «برگ امروز». The reader's browser names the day (its own Tehran day on /today, the day in the
 * address on /today/MM-DD); the answer depends only on that day and on the current Solar Hijri year. */
import { createServerFn } from '@tanstack/react-start'
import { tehranToday } from '../data/festivals/upcoming'
import { parseKey } from '../lib/birthday/date'
import type { Leaf } from '../lib/today/types'
import { buildLeaf } from './today/leaf'

export const getLeaf = createServerFn({ method: 'GET' })
  .validator((d: { key: string }) => ({ key: String((d as { key?: unknown } | null)?.key ?? '').slice(0, 5) }))
  .handler(async ({ data }): Promise<Leaf | null> => {
    const md = parseKey(data.key)
    return md ? buildLeaf(md, tehranToday(new Date()).y) : null
  })
