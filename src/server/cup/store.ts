/* The Friday cup's SQL: the only file that knows its two tables (migration c0031_cup in the readers' database).
 * Times are epoch milliseconds. The order of a board is: more right answers, then less time, then who finished
 * first. */
import type { Store } from '../db/store'

type Row = Record<string, unknown>
export interface CupPlayRow { week: string; player: string; pub: string; name: string | null; startedAt: number; picks: number[] | null; score: number | null; ms: number | null; doneAt: number | null }
const toPlay = (r: Row): CupPlayRow => ({
  week: String(r.week), player: String(r.player), pub: String(r.pub), name: r.name == null ? null : String(r.name), startedAt: Number(r.started_at),
  picks: r.picks == null ? null : (JSON.parse(String(r.picks)) as number[]), score: r.score == null ? null : Number(r.score), ms: r.ms == null ? null : Number(r.ms), doneAt: r.done_at == null ? null : Number(r.done_at),
})
const ORDER = 'score DESC, ms ASC, done_at ASC'

export function cupStore(db: Store) {
  return {
    /** the seed of a week's cup; made with `seed` when the week has none yet */
    async seedOf(week: string, seed: number, now: number): Promise<number> {
      await db.run('INSERT INTO cups (week, seed, created_at) VALUES (?, ?, ?) ON CONFLICT DO NOTHING', [week, seed, now])
      return Number((await db.get<Row>('SELECT seed FROM cups WHERE week = ?', [week]))!.seed)
    },
    async knownSeed(week: string): Promise<number | null> {
      const r = await db.get<Row>('SELECT seed FROM cups WHERE week = ?', [week])
      return r ? Number(r.seed) : null
    },
    async play(week: string, player: string): Promise<CupPlayRow | null> {
      const r = await db.get<Row>('SELECT * FROM cup_plays WHERE week = ? AND player = ?', [week, player])
      return r ? toPlay(r) : null
    },
    async byPub(week: string, pub: string): Promise<CupPlayRow | null> {
      const r = await db.get<Row>('SELECT * FROM cup_plays WHERE week = ? AND pub = ?', [week, pub])
      return r ? toPlay(r) : null
    },
    /** false when the player is already in, or the public name is taken */
    async begin(p: { week: string; player: string; pub: string; name: string | null; now: number }): Promise<boolean> {
      return (await db.run('INSERT INTO cup_plays (week, player, pub, name, started_at) VALUES (?, ?, ?, ?, ?) ON CONFLICT DO NOTHING', [p.week, p.player, p.pub, p.name, p.now])) > 0
    },
    /** false when the play is already finished (a play is finished once) */
    async finish(p: { week: string; player: string; picks: number[]; score: number; ms: number; now: number }): Promise<boolean> {
      return (await db.run('UPDATE cup_plays SET picks = ?, score = ?, ms = ?, done_at = ? WHERE week = ? AND player = ? AND done_at IS NULL', [JSON.stringify(p.picks), p.score, p.ms, p.now, p.week, p.player])) > 0
    },
    /** everyone who came in, finished or not */
    async entered(week: string): Promise<number> {
      return Number((await db.get<Row>('SELECT COUNT(*) AS n FROM cup_plays WHERE week = ?', [week]))?.n ?? 0)
    },
    async finished(week: string): Promise<number> {
      return Number((await db.get<Row>('SELECT COUNT(*) AS n FROM cup_plays WHERE week = ? AND done_at IS NOT NULL', [week]))?.n ?? 0)
    },
    async top(week: string, limit: number): Promise<CupPlayRow[]> {
      return (await db.all<Row>(`SELECT * FROM cup_plays WHERE week = ? AND done_at IS NOT NULL ORDER BY ${ORDER} LIMIT ?`, [week, limit])).map(toPlay)
    },
    /** the place of a finished play: one more than the plays ahead of it */
    async rankOf(p: CupPlayRow): Promise<number> {
      const r = await db.get<Row>(
        'SELECT COUNT(*) AS n FROM cup_plays WHERE week = ? AND done_at IS NOT NULL AND (score > ? OR (score = ? AND ms < ?) OR (score = ? AND ms = ? AND done_at < ?))',
        [p.week, p.score, p.score, p.ms, p.score, p.ms, p.doneAt])
      return Number(r?.n ?? 0) + 1
    },
    async deleteBefore(week: string): Promise<number> {
      return db.run('DELETE FROM cups WHERE week < ?', [week])
    },
  }
}
export type CupStore = ReturnType<typeof cupStore>
