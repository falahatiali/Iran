/* HTTP edge of «زندگی من کنار تاریخ»: the life line of a birth year. Read only; nothing is stored. */
import { createServerFn } from '@tanstack/react-start'
import { tehranToday } from '../data/festivals/upcoming'
import { parseLifeParam, type LifeLine } from '../lib/life/model'
import { lifeLine } from './life/line'

export const getLifeLine = createServerFn({ method: 'GET' })
  .validator((d: { year?: unknown }) => ({ year: typeof d?.year === 'string' ? d.year : '' }))
  .handler(({ data }): LifeLine | null => {
    const now = tehranToday(new Date()).y
    const q = parseLifeParam(data.year, now)
    return q ? lifeLine(q, now) : null
  })
