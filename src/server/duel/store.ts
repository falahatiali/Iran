/* The duel's SQL: the only file that knows its two tables (migration c0030_duel in the readers' database). Times
 * are epoch milliseconds. */
import type { Store } from '../db/store'

type Row = Record<string, unknown>
export interface DuelRow { id: number; code: string; seed: number; host: string; createdAt: number }
export interface PlayRow { player: string; name: string | null; picks: number[]; score: number; ms: number; at: number }

const toDuel = (r: Row): DuelRow => ({ id: Number(r.id), code: String(r.code), seed: Number(r.seed), host: String(r.host), createdAt: Number(r.created_at) })
const toPlay = (r: Row): PlayRow => ({ player: String(r.player), name: r.name == null ? null : String(r.name), picks: JSON.parse(String(r.picks)) as number[], score: Number(r.score), ms: Number(r.ms), at: Number(r.at) })

export function duelStore(db: Store) {
  return {
    /** false when the code is already taken */
    async insertDuel(d: { code: string; seed: number; host: string; now: number }): Promise<boolean> {
      return (await db.run('INSERT INTO duels (code, seed, host, created_at) VALUES (?, ?, ?, ?) ON CONFLICT DO NOTHING', [d.code, d.seed, d.host, d.now])) > 0
    },
    async byCode(code: string): Promise<DuelRow | null> {
      const r = await db.get<Row>('SELECT * FROM duels WHERE code = ?', [code])
      return r ? toDuel(r) : null
    },
    async plays(duelId: number): Promise<PlayRow[]> {
      return (await db.all<Row>('SELECT * FROM duel_plays WHERE duel_id = ? ORDER BY at', [duelId])).map(toPlay)
    },
    async countPlays(duelId: number): Promise<number> {
      return Number((await db.get<Row>('SELECT COUNT(*) AS n FROM duel_plays WHERE duel_id = ?', [duelId]))?.n ?? 0)
    },
    /** false when this player has already played this duel: a duel is played once */
    async insertPlay(duelId: number, p: PlayRow): Promise<boolean> {
      return (await db.run('INSERT INTO duel_plays (duel_id, player, name, picks, score, ms, at) VALUES (?, ?, ?, ?, ?, ?, ?) ON CONFLICT DO NOTHING', [duelId, p.player, p.name, JSON.stringify(p.picks), p.score, p.ms, p.at])) > 0
    },
    /** duels a host made since a moment (the cap on making duels) */
    async madeSince(host: string, since: number): Promise<number> {
      return Number((await db.get<Row>('SELECT COUNT(*) AS n FROM duels WHERE host = ? AND created_at >= ?', [host, since]))?.n ?? 0)
    },
    async deleteBefore(before: number): Promise<number> {
      return db.run('DELETE FROM duels WHERE created_at < ?', [before])
    },
  }
}
export type DuelStore = ReturnType<typeof duelStore>
