/* HTTP edge of «گنج‌نامه». Everything but the landing page's two numbers needs an account. Rules live in
 * ./ganj/service.ts; the puzzles (./ganj/puzzles.ts) never leave the server. */
import { createServerFn } from '@tanstack/react-start'
import { checkCsrf, current, guard, signedIn, v } from './http'

export const getGanjPublic = createServerFn({ method: 'GET' }).handler(async () => guard(async (s) => ({ numbers: await s.ganjPublic() })))

export const getGanjHall = createServerFn({ method: 'GET' })
  .handler(async () => guard(async (s) => s.ganjHall()))

export const getGanjState = createServerFn({ method: 'POST' })
  .handler(async () => guard(async (s) => s.ganjState(await signedIn(s))))

export const startGanj = createServerFn({ method: 'POST' })
  .validator(v<{ mode?: number }>())
  .handler(async ({ data }) => guard(async (s) => { checkCsrf(); return s.ganjStart(await signedIn(s), data) }))

export const modeGanj = createServerFn({ method: 'POST' })
  .validator(v<{ mode: number }>())
  .handler(async ({ data }) => guard(async (s) => { checkCsrf(); return s.ganjMode(await signedIn(s), data) }))

export const answerGanj = createServerFn({ method: 'POST' })
  .validator(v<{ answer: string; sig?: number }>())
  .handler(async ({ data }) => guard(async (s) => { checkCsrf(); return s.ganjAnswer(await signedIn(s), data) }))

export const hintGanj = createServerFn({ method: 'POST' })
  .handler(async () => guard(async (s) => { checkCsrf(); return s.ganjHint(await signedIn(s)) }))

export const adminGanjOverview = createServerFn({ method: 'POST' })
  .handler(async () => guard(async (s) => s.adminGanjOverview(await current(s))))

export const adminGanjPlayers = createServerFn({ method: 'POST' })
  .validator(v<{ search?: string; offset?: number; limit?: number }>())
  .handler(async ({ data }) => guard(async (s) => s.adminGanjPlayers(await current(s), data)))

export const adminGanjAttempts = createServerFn({ method: 'POST' })
  .handler(async () => guard(async (s) => s.adminGanjAttempts(await current(s))))

export const adminGanjStage = createServerFn({ method: 'POST' })
  .validator(v<{ stage: number; level: number; closed: boolean }>())
  .handler(async ({ data }) => guard(async (s) => { checkCsrf(); return s.adminGanjStage(await current(s), data) }))

export const adminGanjPlayer = createServerFn({ method: 'POST' })
  .validator(v<{ userId: number; action: 'unlock' | 'reset' | 'exclude' | 'include' | 'unflag' | 'forgive' }>())
  .handler(async ({ data }) => guard(async (s) => { checkCsrf(); return s.adminGanjPlayer(await current(s), data) }))

export const adminGanjPreview = createServerFn({ method: 'POST' })
  .validator(v<{ stage: number; level: number }>())
  .handler(async ({ data }) => guard(async (s) => s.adminGanjPreview(await current(s), data)))
