/* HTTP edge of «چهار گوشهٔ من»: the towns of a shared code. Public and the same for everyone; the city data is read
 * only inside the call, so the page's own script stays small. Rules live in ./corners/resolve.ts. */
import { createServerFn } from '@tanstack/react-start'
import type { Corner } from '../lib/corners/model'
import { obj } from './http'

export const getCorners = createServerFn({ method: 'GET' })
  .validator((d: { code: unknown }) => ({ code: obj<{ code?: unknown }>(d).code }))
  .handler(async ({ data }): Promise<Corner[] | null> => {
    const { cornersFor } = await import('./corners/resolve')
    return cornersFor(data.code)
  })
