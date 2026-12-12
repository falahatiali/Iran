/* HTTP edge of the caravan's journey on the account. The journey lives in the browser and needs no account; only a
 * signed-in reader's sync touches the server. Rules live in ./home/caravanService and lib/home/caravan. */
import { createServerFn } from '@tanstack/react-start'
import type { CaravanState } from '../lib/home/caravan'
import { checkCsrf, guard, signedIn, v } from './http'

/** Merge this browser's journey into the account; the answer is the account's journey. */
export const syncCaravan = createServerFn({ method: 'POST' })
  .validator(v<{ state: CaravanState }>())
  .handler(async ({ data }) => guard(async (s) => { checkCsrf(); return s.syncCaravan(await signedIn(s), data.state) }))
