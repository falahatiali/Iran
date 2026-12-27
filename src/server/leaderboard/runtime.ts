/* Server-only: the one leaderboard service of this process, on the readers' database. */
import { openReaders } from '../db/readers'
import { createLeaderboard, type Leaderboard } from './service'

let p: Promise<Leaderboard> | null = null
export function getLeaderboard(): Promise<Leaderboard> {
  p ??= openReaders().then((db) => createLeaderboard(db))
  p.catch(() => { p = null })
  return p
}
