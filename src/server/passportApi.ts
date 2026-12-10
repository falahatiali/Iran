/* HTTP edge of «گذرنامهٔ تاریخ». The catalog is a public read (the same for everyone, cacheable); the passport itself
 * lives in the browser and needs no account. Only a signed-in reader's sync touches the server. Rules live in ./passport/*. */
import { createServerFn } from '@tanstack/react-start'
import type { PassportCatalog } from '../lib/passport/catalog'
import type { StampRecord } from '../lib/passport/state'
import { checkCsrf, guard, signedIn, v } from './http'
import { passportCatalog } from './passport/catalog'

/** Every dynasty in time order under its era, and every ruler with a dossier: what the passport can hold. */
export const getPassportCatalog = createServerFn({ method: 'GET' }).handler(async (): Promise<PassportCatalog> => passportCatalog())

/** Merge this browser's stamps into the account; the answer is the account's whole passport. */
export const syncPassport = createServerFn({ method: 'POST' })
  .validator(v<{ stamps: StampRecord[] }>())
  .handler(async ({ data }) => guard(async (s) => { checkCsrf(); return s.syncPassport(await signedIn(s), data.stamps ?? []) }))
