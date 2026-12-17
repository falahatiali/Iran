/* Server function for «ایران در یک دقیقه». The reader's browser names the day (its own Tehran day on /minute, the
 * day in the address on /minute/MM-DD); the answer depends only on that day and the current Solar Hijri year. */
import { createServerFn } from '@tanstack/react-start'
import type { Story } from '../lib/minute/model'
import { storyFor, storyYear } from './minute/story'

export const getMinute = createServerFn({ method: 'GET' })
  .validator((d: { key: string }) => ({ key: String((d as { key?: unknown } | null)?.key ?? '').slice(0, 5) }))
  .handler(async ({ data }): Promise<{ story: Story; year: number } | null> => {
    const year = storyYear()
    const story = storyFor(data.key, year)
    return story ? { story, year } : null
  })
