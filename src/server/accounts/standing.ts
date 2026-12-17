/* The deeds behind a reader's points, counted from what the account already holds. Nothing is stored for the points
 * themselves (lib/standing turns the deeds into points and a rank), so they cannot disagree with their sources. */
import type { Storage } from '../comments/storage/types'
import { standingOf, type Deeds, type Standing } from '../../lib/standing'

export async function deedsOf(db: Storage, userId: number): Promise<Deeds> {
  const [reading, stamps, medals, comments, posts, contributions, path] = await Promise.all([
    db.reading.count(userId), db.passport.list(userId), db.medals.list(userId), db.comments.countByUser(userId, 'approved'),
    db.posts.standing(userId), db.contributions.countAccepted(userId), db.journey.readerTotals(userId),
  ])
  const grade = (g: number) => medals.filter((m) => m.grade === g).length
  return {
    completed: reading.completed, started: Math.max(0, reading.started - reading.completed), stamps: stamps.length,
    bronze: grade(1), silver: grade(2), gold: grade(3), comments, posts: posts.posts, likes: posts.likes, contributions, days: path.days,
  }
}

export const standingFor = async (db: Storage, userId: number): Promise<Standing> => standingOf(await deedsOf(db, userId))
