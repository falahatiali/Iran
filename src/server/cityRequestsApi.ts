/* HTTP edge of the «زادگاه من» request log and its admin report (rules in ./cities/requests.ts). */
import { createServerFn } from '@tanstack/react-start'
import { checkCsrf, current, facts, guard, obj } from './http'

type LogIn = { kind: 'view' | 'unmatched'; slug?: string; query?: string }
export const logCityRequest = createServerFn({ method: 'POST' })
  .validator((d: LogIn) => obj<LogIn>(d))
  .handler(async ({ data }) => guard(async (s) => {
    checkCsrf()
    const f = facts()
    return { stored: await s.recordCityRequest(data, { ip: f.ip, userAgent: f.userAgent }) }
  }))

export const adminCityReport = createServerFn({ method: 'POST' })
  .handler(async () => guard(async (s) => s.cityReport(await current(s))))
