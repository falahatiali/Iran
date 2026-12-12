/* HTTP edge of the daily games' account sync. The games themselves need no account (their days live in the browser);
 * only a signed-in reader's sync touches the server. Rules live in ./games/service.ts. */
import { createServerFn } from '@tanstack/react-start'
import type { GameRecord } from '../lib/games/record'
import { checkCsrf, guard, signedIn, v } from './http'

/** Merge this browser's game days into the account; the answer is everything the account holds. */
export const syncGames = createServerFn({ method: 'POST' })
  .validator(v<{ record: GameRecord }>())
  .handler(async ({ data }) => guard(async (s) => { checkCsrf(); return s.syncGames(await signedIn(s), data.record) }))
