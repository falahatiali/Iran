/* HTTP edge of the admin's «سلامت سامانه» page. Behind the panel's gate and the `system.view` right; a POST, so no
 * shared cache ever keeps an answer. The page does not depend on OpenObserve: the numbers come from the site itself. */
import { createServerFn } from '@tanstack/react-start'
import { current, guard, obj } from './http'
import { needPermission } from './accounts/staff'
import type { HealthPayload } from '../lib/healthTypes'

export const adminHealth = createServerFn({ method: 'POST' })
  .validator((d: { range?: string }) => obj<{ range?: string }>(d))
  .handler(async ({ data }) => guard(async (s): Promise<HealthPayload> => {
    needPermission(await current(s), 'system.view')
    const { healthReport, healthHistory, slowPages } = await import('./health/collect')
    const range = data.range === 'day' || data.range === 'week' ? data.range : 'hour'
    const [report, history] = await Promise.all([healthReport(), healthHistory(range)])
    return { report, history, pages: slowPages() }
  }))
