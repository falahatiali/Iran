/* HTTP edge of the game tables (docs/leaderboards.md). Anyone may read; the signed-in reader's own row is marked.
 * Only first names leave the server. */
import { createServerFn } from '@tanstack/react-start'
import { BOARD_GAMES, isBoardGame } from '../lib/leaderboard/rules'
import { AppError } from './comments/errors'
import { current, guard, v } from './http'
import { getLeaderboard } from './leaderboard/runtime'

export const getGameBoard = createServerFn({ method: 'POST' })
  .validator(v<{ game: string }>())
  .handler(async ({ data }) => guard(async (s) => {
    if (!isBoardGame(data.game)) throw new AppError('not_found')
    const u = await current(s)
    return { board: await (await getLeaderboard()).board(data.game, u && !u.blocked ? u.id : null) }
  }))

/** the total over every game with a table: for the hall on /games */
export const getOverallBoard = createServerFn({ method: 'POST' })
  .validator(v<{ week?: boolean }>())
  .handler(async ({ data }) => guard(async (s) => {
    const u = await current(s)
    return { ...(await (await getLeaderboard()).overall(u && !u.blocked ? u.id : null, BOARD_GAMES, data.week === true)) }
  }))
