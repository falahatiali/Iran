/* HTTP edge of «مسیر خواننده»: the two pings every page sends, the reader's own road, and the admin's reports.
 * Rules live in ./journey/service.ts. Everything is a POST, so no shared cache ever keeps an answer. */
import { createServerFn } from '@tanstack/react-start'
import { getRequestHeader } from '@tanstack/react-start/server'
import { checkCsrf, current, facts, guard, signedIn, v } from './http'
import type { LeavePing, ViewPing } from '../lib/journeyTypes'
import type { AudienceFilter, StepPing } from '../lib/audience'

/** The browser asked not to be followed (Do Not Track, Global Privacy Control), or the call is not from our own page. */
function mayLog(): boolean {
  if (getRequestHeader('sec-gpc') === '1' || getRequestHeader('dnt') === '1') return false
  const site = getRequestHeader('sec-fetch-site')
  return !site || site === 'same-origin'
}
/** Who is asking, for the visit's facts. Behind Cloudflare the visitor's own address and its place come in headers the
 * edge network sets (the place only once «visitor location headers» is switched on there); without them, the address
 * is the one the proxy chain gives. These lines feed statistics only, never an access decision. */
function origin() {
  const f = facts()
  const viaEdge = !!getRequestHeader('cf-ray')
  return {
    ip: (viaEdge && getRequestHeader('cf-connecting-ip')) || f.ip, userAgent: f.userAgent, deviceId: f.deviceId,
    geo: viaEdge ? { country: getRequestHeader('cf-ipcountry'), region: getRequestHeader('cf-region'), city: getRequestHeader('cf-ipcity'), zone: getRequestHeader('cf-timezone') } : undefined,
  }
}

export const logView = createServerFn({ method: 'POST' })
  .validator(v<ViewPing>())
  .handler(async ({ data }) => guard(async (s) => (mayLog() ? s.logView(await current(s), data, origin()) : { kept: false })))

export const logLeave = createServerFn({ method: 'POST' })
  .validator(v<LeavePing & { v: string; p?: string }>())
  .handler(async ({ data }) => guard(async (s) => (mayLog() ? s.logLeave(await current(s), data, { ip: facts().ip }) : { kept: false })))

export const logFeatureStep = createServerFn({ method: 'POST' })
  .validator(v<StepPing>())
  .handler(async ({ data }) => guard(async (s) => (mayLog() ? s.logStep(await current(s), data, { ip: facts().ip }) : { kept: false })))

export const getMyJourney = createServerFn({ method: 'POST' }).handler(async () => guard(async (s) => ({ journey: await s.myJourney(await signedIn(s)) })))

export const getMyJourneySteps = createServerFn({ method: 'POST' })
  .validator(v<{ before?: number }>())
  .handler(async ({ data }) => guard(async (s) => s.myJourneySteps(await signedIn(s), data)))

export const clearMyJourney = createServerFn({ method: 'POST' }).handler(async () => guard(async (s) => { checkCsrf(); return s.clearMyJourney(await signedIn(s)) }))

/* ---------- admin (the service checks the admin on every call) ---------- */

export const adminOverview = createServerFn({ method: 'POST' })
  .validator(v<{ days?: number }>())
  .handler(async ({ data }) => guard(async (s) => ({ overview: await s.adminOverview(await current(s), data) })))

export const adminPages = createServerFn({ method: 'POST' })
  .validator(v<{ days?: number; search?: string; sort?: string; offset?: number }>())
  .handler(async ({ data }) => guard(async (s) => ({ pages: await s.adminPages(await current(s), data) })))

export const adminPage = createServerFn({ method: 'POST' })
  .validator(v<{ path: string; days?: number }>())
  .handler(async ({ data }) => guard(async (s) => ({ report: await s.adminPage(await current(s), data) })))

export const adminVisits = createServerFn({ method: 'POST' })
  .validator(v<{ before?: number; who?: string; days?: number; filter?: AudienceFilter; facts?: boolean }>())
  .handler(async ({ data }) => guard(async (s) => s.adminVisits(await current(s), data)))

export const adminVisit = createServerFn({ method: 'POST' })
  .validator(v<{ id: string }>())
  .handler(async ({ data }) => guard(async (s) => s.adminVisit(await current(s), data)))

export const adminReader = createServerFn({ method: 'POST' })
  .validator(v<{ id: number }>())
  .handler(async ({ data }) => guard(async (s) => ({ reader: await s.adminReader(await current(s), data) })))

export const adminReaderSteps = createServerFn({ method: 'POST' })
  .validator(v<{ id: number; before?: number }>())
  .handler(async ({ data }) => guard(async (s) => s.adminReaderSteps(await current(s), data)))

export const adminAudience = createServerFn({ method: 'POST' })
  .validator(v<{ days?: number; filter?: AudienceFilter }>())
  .handler(async ({ data }) => guard(async (s) => ({ audience: await s.adminAudience(await current(s), data) })))

export const adminFeatures = createServerFn({ method: 'POST' })
  .validator(v<{ days?: number }>())
  .handler(async ({ data }) => guard(async (s) => ({ report: await s.adminFeatures(await current(s), data) })))

export const adminFeatureEvents = createServerFn({ method: 'POST' })
  .validator(v<{ feature?: string; before?: number }>())
  .handler(async ({ data }) => guard(async (s) => s.adminFeatureEvents(await current(s), data)))
