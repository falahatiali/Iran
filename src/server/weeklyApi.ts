/* HTTP edge of «پروندهٔ هفته» (lib/weekly.ts). The two GETs answer the same for every visitor, so a shared cache may
 * keep them; a member's early reading depends on the session, so it is a POST (cacheSafety.test.ts). */
import { createServerFn } from '@tanstack/react-start'
import { guard, signedIn, v } from './http'

export const getWeeklyList = createServerFn({ method: 'GET' }).handler(async () => guard(async (s) => s.weeklyList()))

/** the piece as everyone may see it: its words only once it is public */
export const getWeeklyPiece = createServerFn({ method: 'GET' })
  .validator(v<{ slug: string }>())
  .handler(async ({ data }) => guard(async (s) => s.weeklyPiece(data.slug)))

/** a member reads a piece in its first week */
export const readWeeklyEarly = createServerFn({ method: 'POST' })
  .validator(v<{ slug: string }>())
  .handler(async ({ data }) => guard(async (s) => s.weeklyPiece(data.slug, await signedIn(s))))
