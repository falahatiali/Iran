/* HTTP edge of «نشان‌های دودمانی». The shelves (what each medal counts) are a public read, the same for everyone;
 * the reader's own medals need an account. Rules live in ./medals/service.ts and lib/medals/rules.ts. */
import { createServerFn } from '@tanstack/react-start'
import type { Shelf } from '../lib/medals/rules'
import { checkCsrf, guard, signedIn, v } from './http'
import { medalShelves } from './medals/shelves'

/** Every dynasty with its rulers' ids: what the medals count. */
export const getMedalShelves = createServerFn({ method: 'GET' }).handler(async (): Promise<Shelf[]> => medalShelves())

/** Works out and keeps this reader's medals; the answer is every medal they hold. */
export const syncMedals = createServerFn({ method: 'POST' })
  .handler(async () => guard(async (s) => { checkCsrf(); return s.syncMedals(await signedIn(s)) }))

/** The reader has seen the unlock of these medals. */
export const markMedalsSeen = createServerFn({ method: 'POST' })
  .validator(v<{ ids: string[] }>())
  .handler(async ({ data }) => guard(async (s) => { checkCsrf(); return s.markMedalsSeen(await signedIn(s), data.ids ?? []) }))
