/* HTTP edge of «پیشنهاد اصلاح»: a reader's proposals, and the admin's list and decisions. Rules live in
 * ./contributions/service.ts and lib/contributions/rules.ts. */
import { createServerFn } from '@tanstack/react-start'
import { checkCsrf, current, guard, signedIn, v } from './http'

export const submitContribution = createServerFn({ method: 'POST' })
  .validator(v<{ page: string; kind: string; quote: string; proposal: string; source: string }>())
  .handler(async ({ data }) => guard(async (s) => { checkCsrf(); return s.submitContribution(await signedIn(s), data) }))

export const myContributions = createServerFn({ method: 'POST' })
  .handler(async () => guard(async (s) => s.myContributions(await signedIn(s))))

export const adminContributions = createServerFn({ method: 'POST' })
  .validator(v<{ status?: 'pending' | 'accepted' | 'rejected' }>())
  .handler(async ({ data }) => guard(async (s) => s.adminContributions(await current(s), data.status)))

export const decideContribution = createServerFn({ method: 'POST' })
  .validator(v<{ id: number; decision: 'accepted' | 'rejected'; note: string }>())
  .handler(async ({ data }) => guard(async (s) => { checkCsrf(); return s.decideContribution(await current(s), data) }))
