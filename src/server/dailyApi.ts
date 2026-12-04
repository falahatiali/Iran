/* Server functions for the daily features. The client asks with its own Tehran date; the answer depends only on
 * that date, so every reader sees the same page for the same day. */
import { createServerFn } from '@tanstack/react-start'
import { onThisDay } from './daily/onThisDay'
import type { OnThisDay } from '../lib/daily/types'

const int = (v: unknown, lo: number, hi: number) => {
  const n = Number(v)
  return Number.isInteger(n) && n >= lo && n <= hi ? n : null
}

export const getOnThisDay = createServerFn({ method: 'GET' })
  .validator((d: { m: number; d: number }) => {
    const o = (d && typeof d === 'object' ? d : {}) as { m?: unknown; d?: unknown }
    return { m: int(o.m, 1, 12) ?? 1, d: int(o.d, 1, 31) ?? 1 }
  })
  .handler(async ({ data }): Promise<OnThisDay> => onThisDay(data.m, data.d))
