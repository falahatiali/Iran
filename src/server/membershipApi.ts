/* HTTP edge of «ویژهٔ اعضا»: the admin's switches and a member's «دفتر فال». Every call depends on the session, so
 * every call is a POST (cacheSafety.test.ts). The doors' state itself travels with `getMe`. Rules: ./membership/service.ts. */
import { createServerFn } from '@tanstack/react-start'
import { checkCsrf, current, guard, signedIn, v } from './http'

export const adminGates = createServerFn({ method: 'POST' }).handler(async () => guard(async (s) => s.adminGates(await current(s))))

export const adminSetGate = createServerFn({ method: 'POST' })
  .validator(v<{ id: string; enabled: boolean }>())
  .handler(async ({ data }) => guard(async (s) => { checkCsrf(); return s.adminSetGate(await current(s), data.id, data.enabled) }))

export const logFal = createServerFn({ method: 'POST' })
  .validator(v<{ ghazal: number }>())
  .handler(async ({ data }) => guard(async (s) => { checkCsrf(); return s.logFal(await signedIn(s), data.ghazal) }))

export const getFalDiary = createServerFn({ method: 'POST' }).handler(async () => guard(async (s) => s.falDiary(await signedIn(s))))

/** «دفتر من»: this browser's notes and removal marks joined with the account's. */
export const syncNotebook = createServerFn({ method: 'POST' })
  .validator(v<{ notes: unknown[]; gone: Record<string, number> }>())
  .handler(async ({ data }) => guard(async (s) => { checkCsrf(); return s.syncNotebook(await signedIn(s), data) }))

/** «نامه می‌رسد»: this browser's journeys (series → the day it began) joined with the account's. */
export const syncReplay = createServerFn({ method: 'POST' })
  .validator(v<{ journeys: unknown }>())
  .handler(async ({ data }) => guard(async (s) => { checkCsrf(); return s.syncReplay(await signedIn(s), data) }))

/** «از راوی بپرس»: passages of the site's own texts that fit the question. */
export const askNarrator = createServerFn({ method: 'POST' })
  .validator(v<{ question: string }>())
  .handler(async ({ data }) => guard(async (s) => { checkCsrf(); return s.askNarrator(await current(s), data.question) }))

export const adminNarrator = createServerFn({ method: 'POST' }).handler(async () => guard(async (s) => s.adminNarrator(await current(s))))

/** «دعوت دوستان»: who stands behind a link (the same for every visitor, so a GET). */
export const getInviteInfo = createServerFn({ method: 'GET' })
  .validator(v<{ no: string }>())
  .handler(async ({ data }) => guard(async (s) => s.inviteInfo(data.no)))

export const claimInvite = createServerFn({ method: 'POST' })
  .validator(v<{ no: number }>())
  .handler(async ({ data }) => guard(async (s) => { checkCsrf(); return s.claimInvite(await signedIn(s), data.no) }))

export const getMyInvites = createServerFn({ method: 'POST' }).handler(async () => guard(async (s) => s.myInvites(await signedIn(s))))

/** «هفت روز با ایران»: the member's certificate, once every day is marked. */
export const finishCourse = createServerFn({ method: 'POST' })
  .validator(v<{ days: number[] }>())
  .handler(async ({ data }) => guard(async (s) => { checkCsrf(); return s.finishCourse(await signedIn(s), data.days) }))
