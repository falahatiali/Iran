/* «گنج‌نامه»: the rules of the road. A puzzle is never stored: it is made again, the same, from a secret kept in the
 * database, the traveller's id, the stage, the copy number and the stage's level. So every traveller has their own
 * puzzle, nothing about an answer ever leaves the server, and a wrong answer costs time (1, 5, 30 minutes, then six
 * hours and a fresh copy). docs/ganjnameh.md has the whole design. */
import { AppError } from '../comments/errors'
import { randomToken } from '../comments/crypto'
import type { SessionUser } from '../comments/service'
import type { GanjPlayer, GanjSetting, GanjStage } from '../comments/storage/types'
import type { AccountContext } from '../accounts/context'
import { GEAR, HINTS_PER_KHAN, STAGE_COUNT, type AdminGanjAttempt, type AdminGanjOverview, type AdminGanjPlayer, type GanjPublic, type GanjState, type PuzzleView } from '../../lib/ganj/types'
import { makePuzzle, type Made } from './puzzles'
import { seeded } from './rng'
import { STAGE_DEFS } from './stages'

export const GANJ = {
  /** the wait after the 1st, 2nd, 3rd and 4th wrong answer in a row; the 4th also brings a fresh copy of the puzzle */
  cool: [60_000, 5 * 60_000, 30 * 60_000, 6 * 3600_000],
  /** answers per traveller per hour, whatever the locks say */
  rate: 40,
  /** calls of the state per traveller per hour */
  reads: 600,
  /** calls of the admin's side per admin per hour */
  adminCalls: 1200,
} as const

const DAY = 24 * 3600_000

/** the name of the secret every puzzle of this season grows from, and the labels it is mixed with */
export const GANJ_SECRET = 'ganj_season_1'
export const puzzleLabel = (userId: number, stage: number, variant: number, level: number) => `p:${userId}:${stage}:${variant}:${level}`
export const gearLabel = (userId: number) => `gear:${userId}`

export function ganjService(ctx: Pick<AccountContext, 'db' | 'now' | 'rl'>) {
  const { db, now, rl } = ctx
  let secret: Promise<string> | null = null
  const key = () => (secret ??= db.secrets.getOrCreate(GANJ_SECRET, randomToken(48)))
  let publicCache: { at: number; value: GanjPublic } | null = null

  const settings = async () => {
    const held = new Map((await db.ganj.listSettings()).map((x) => [x.stage, x]))
    return STAGE_DEFS.map((d): GanjSetting => held.get(d.id) ?? { stage: d.id, level: d.level, closed: false })
  }
  const gearDigits = async (userId: number) => { const r = seeded(await key(), gearLabel(userId)); return GEAR.map(() => r.between(1, 9)) }
  const puzzleOf = async (userId: number, row: GanjStage, level: number): Promise<Made> => {
    const def = STAGE_DEFS[row.stage - 1]
    return makePuzzle(def.kind, seeded(await key(), puzzleLabel(userId, row.stage, row.variant, level)), level, await gearDigits(userId))
  }
  const fresh = (stage: number, at: number): GanjStage => ({ stage, variant: 0, openedAt: at, solvedAt: null, wrong: 0, streak: 0, hints: 0, lockedUntil: null })
  const must = (user: SessionUser | null) => { if (!user) throw new AppError('unauthorized'); if (user.blocked) throw new AppError('blocked'); return user }
  /** The admin's side answers `not_found` to everyone else, signed in or not: it does not say that it exists. Every
   * call is checked here, on the server, against the session (the admin is whoever ADMIN_EMAILS names), and counted. */
  const admin = async (user: SessionUser | null) => {
    if (!user?.isAdmin || user.blocked) throw new AppError('not_found')
    const bucket = `ganj:admin:${user.id}`
    if (await rl.exceeded(bucket, GANJ.adminCalls, 3_600_000)) throw new AppError('too_many_requests', { retryAfter: 600 })
    await rl.hit(bucket)
    return user
  }

  async function view(userId: number, player: GanjPlayer | null): Promise<GanjState> {
    const t = now()
    if (!player) return { started: false, stage: 0, road: [], gear: [], intro: '', puzzle: null, tale: null, lockedUntil: null, wrong: 0, hintsLeft: HINTS_PER_KHAN, hints: [], closed: false, now: t }
    const rows = await db.ganj.listStages(userId)
    const digits = await gearDigits(userId)
    const solved = rows.filter((r) => r.solvedAt != null)
    const road = rows.map((r) => { const d = STAGE_DEFS[r.stage - 1]; return { id: d.id, place: d.place, title: d.title, solved: r.solvedAt != null } })
    const gear = solved.filter((r) => r.stage <= GEAR.length).map((r) => ({ id: GEAR[r.stage - 1].id, digit: digits[r.stage - 1] }))
    const hintsUsed = rows.reduce((s, r) => s + r.hints, 0)
    const last = solved.length ? STAGE_DEFS[solved[solved.length - 1].stage - 1].tale : null
    const row = rows.find((r) => r.stage === player.stage && r.solvedAt == null)
    let puzzle: PuzzleView | null = null, hints: string[] = [], closed = false
    if (row) {
      const set = (await settings())[row.stage - 1]
      closed = set.closed
      if (!closed) { const made = await puzzleOf(userId, row, set.level); puzzle = made.view; hints = made.hints.slice(0, row.hints) }
    }
    return {
      started: true, stage: player.stage, road, gear, intro: row ? STAGE_DEFS[row.stage - 1].intro : '', puzzle, tale: last,
      lockedUntil: row?.lockedUntil != null && row.lockedUntil > t ? row.lockedUntil : null, wrong: row?.wrong ?? 0,
      hintsLeft: Math.max(0, HINTS_PER_KHAN - hintsUsed), hints, closed, now: t,
    }
  }

  return {
    /** how many are on the road and how many hold the seal: the landing page's two numbers (no account needed) */
    async ganjPublic(): Promise<GanjPublic> {
      const t = now()
      if (publicCache && t - publicCache.at < 60_000) return publicCache.value
      const players = await db.ganj.listPlayers()
      publicCache = { at: t, value: { travellers: players.length, sealed: players.filter((p) => p.finishedAt != null && !p.excluded).length } }
      return publicCache.value
    },

    async ganjState(user: SessionUser | null): Promise<{ state: GanjState }> {
      const u = must(user)
      const bucket = `ganj:read:${u.id}`
      if (await rl.exceeded(bucket, GANJ.reads, 3_600_000)) throw new AppError('too_many_requests', { retryAfter: 600 })
      await rl.hit(bucket)
      return { state: await view(u.id, await db.ganj.getPlayer(u.id)) }
    },

    /** «کوله را بردار»: puts the traveller at their own door. Calling it again changes nothing. */
    async ganjStart(user: SessionUser | null): Promise<{ state: GanjState }> {
      const u = must(user)
      let player = await db.ganj.getPlayer(u.id)
      if (!player) {
        const t = now()
        player = { userId: u.id, startedAt: t, lastAt: t, stage: 1, finishedAt: null, flagged: false, excluded: false }
        await db.ganj.putPlayer(player)
        await db.ganj.putStage(u.id, fresh(1, t))
        publicCache = null
      }
      return { state: await view(u.id, player) }
    },

    async ganjAnswer(user: SessionUser | null, input: { answer?: unknown }): Promise<{ result: 'right' | 'wrong' | 'locked' | 'closed' | 'done'; state: GanjState }> {
      const u = must(user)
      const answer = typeof input?.answer === 'string' ? input.answer : ''
      if (!answer.trim() || answer.length > 400) throw new AppError('invalid_input')
      const player = await db.ganj.getPlayer(u.id)
      if (!player) throw new AppError('not_found')
      if (player.stage > STAGE_COUNT) return { result: 'done', state: await view(u.id, player) }
      const bucket = `ganj:answer:${u.id}`
      if (await rl.exceeded(bucket, GANJ.rate, 3_600_000)) throw new AppError('too_many_requests', { retryAfter: 900 })
      const t = now()
      const row = (await db.ganj.listStages(u.id)).find((r) => r.stage === player.stage) ?? fresh(player.stage, t)
      const set = (await settings())[player.stage - 1]
      if (set.closed) return { result: 'closed', state: await view(u.id, player) }
      if (row.lockedUntil != null && row.lockedUntil > t) return { result: 'locked', state: await view(u.id, player) }
      await rl.hit(bucket)
      const def = STAGE_DEFS[player.stage - 1]
      const ok = (await puzzleOf(u.id, row, set.level)).judge(answer)
      const ms = Math.max(0, t - Math.max(row.openedAt, row.lockedUntil ?? 0))
      await db.ganj.addAttempt({ userId: u.id, stage: player.stage, at: t, ok, ms })
      if (ok) {
        await db.ganj.putStage(u.id, { ...row, solvedAt: t, lockedUntil: null })
        const next = player.stage + 1
        const moved: GanjPlayer = { ...player, stage: next, lastAt: t, finishedAt: next > STAGE_COUNT ? t : null, flagged: player.flagged || t - row.openedAt < def.minMs }
        await db.ganj.putPlayer(moved)
        if (next <= STAGE_COUNT) await db.ganj.putStage(u.id, fresh(next, t))
        publicCache = null
        return { result: 'right', state: await view(u.id, moved) }
      }
      const streak = row.streak + 1
      const renew = streak >= GANJ.cool.length
      await db.ganj.putStage(u.id, { ...row, wrong: row.wrong + 1, streak: renew ? 0 : streak, variant: renew ? row.variant + 1 : row.variant, lockedUntil: t + GANJ.cool[Math.min(streak, GANJ.cool.length) - 1] })
      await db.ganj.putPlayer({ ...player, lastAt: t })
      return { result: 'wrong', state: await view(u.id, player) }
    },

    /** spends one «چراغ» on the stage the traveller stands on */
    async ganjHint(user: SessionUser | null): Promise<{ state: GanjState }> {
      const u = must(user)
      const player = await db.ganj.getPlayer(u.id)
      if (!player) throw new AppError('not_found')
      const rows = await db.ganj.listStages(u.id)
      const row = rows.find((r) => r.stage === player.stage && r.solvedAt == null)
      if (row && rows.reduce((s, r) => s + r.hints, 0) < HINTS_PER_KHAN) {
        const set = (await settings())[row.stage - 1]
        if (!set.closed && row.hints < (await puzzleOf(u.id, row, set.level)).hints.length) await db.ganj.putStage(u.id, { ...row, hints: row.hints + 1 })
      }
      return { state: await view(u.id, player) }
    },

    /* ---------- the admin's side ---------- */

    async adminGanjOverview(user: SessionUser | null): Promise<{ overview: AdminGanjOverview }> {
      await admin(user)
      const t = now()
      const [players, rows, set, today] = await Promise.all([db.ganj.listPlayers(), db.ganj.allStages(), settings(), db.ganj.attemptsSince(t - DAY)])
      const median = (list: number[]) => { if (!list.length) return null; const s = [...list].sort((a, b) => a - b); return s[Math.floor(s.length / 2)] }
      return {
        overview: {
          players: players.length, active24h: players.filter((p) => p.lastAt >= t - DAY).length, finished: players.filter((p) => p.finishedAt != null).length,
          okToday: today.ok, wrongToday: today.wrong, flagged: players.filter((p) => p.flagged).length,
          stages: STAGE_DEFS.map((d) => {
            const mine = rows.filter((r) => r.stage === d.id)
            return {
              id: d.id, kind: d.kind, place: d.place, title: d.title, level: set[d.id - 1].level, closed: set[d.id - 1].closed,
              opened: mine.length, solved: mine.filter((r) => r.solvedAt != null).length,
              wrong: mine.reduce((s, r) => s + r.wrong, 0), hints: mine.reduce((s, r) => s + r.hints, 0),
              medianMs: median(mine.filter((r) => r.solvedAt != null).map((r) => r.solvedAt! - r.openedAt)),
            }
          }),
        },
      }
    },

    async adminGanjPlayers(user: SessionUser | null, q: { search?: unknown; offset?: unknown; limit?: unknown }): Promise<{ players: AdminGanjPlayer[]; total: number }> {
      await admin(user)
      const [players, rows] = await Promise.all([db.ganj.listPlayers(), db.ganj.allStages()])
      const users = new Map((await db.users.findByIds(players.map((p) => p.userId))).map((x) => [x.id, x]))
      const t = now()
      const search = typeof q?.search === 'string' ? q.search.trim().toLowerCase().slice(0, 80) : ''
      const all = players.map((p): AdminGanjPlayer => {
        const mine = rows.filter((r) => r.userId === p.userId)
        const here = mine.find((r) => r.stage === p.stage)
        const x = users.get(p.userId)
        return {
          userId: p.userId, name: x?.displayName ?? x?.username ?? '', email: x?.email ?? '', stage: p.stage,
          wrong: mine.reduce((s, r) => s + r.wrong, 0), hints: mine.reduce((s, r) => s + r.hints, 0), startedAt: p.startedAt, lastAt: p.lastAt,
          lockedUntil: here?.lockedUntil != null && here.lockedUntil > t ? here.lockedUntil : null, flagged: p.flagged, excluded: p.excluded, finishedAt: p.finishedAt,
        }
      }).filter((p) => !search || p.name.toLowerCase().includes(search) || p.email.toLowerCase().includes(search))
      const offset = Math.max(0, Math.floor(Number(q?.offset) || 0)), limit = Math.min(100, Math.max(1, Math.floor(Number(q?.limit) || 50)))
      return { players: all.slice(offset, offset + limit), total: all.length }
    },

    async adminGanjAttempts(user: SessionUser | null): Promise<{ attempts: AdminGanjAttempt[] }> {
      await admin(user)
      const log = await db.ganj.recentAttempts(100)
      const users = new Map((await db.users.findByIds([...new Set(log.map((a) => a.userId))])).map((x) => [x.id, x]))
      return { attempts: log.map((a) => { const x = users.get(a.userId); return { ...a, name: x?.displayName ?? x?.username ?? x?.email ?? '', fast: a.ok && a.ms < STAGE_DEFS[a.stage - 1].minMs } }) }
    },

    /** changes a stage's level, or switches it off and on */
    async adminGanjStage(user: SessionUser | null, input: { stage?: unknown; level?: unknown; closed?: unknown }): Promise<{ done: true }> {
      await admin(user)
      const stage = Number(input?.stage), level = Number(input?.level)
      if (!Number.isInteger(stage) || stage < 1 || stage > STAGE_COUNT || !Number.isInteger(level) || level < 1 || level > 5) throw new AppError('invalid_input')
      await db.ganj.putSetting({ stage, level, closed: input?.closed === true })
      return { done: true }
    },

    /** one traveller: lift the lock, start them over, keep them out of the hall (or let them back), clear the flag */
    async adminGanjPlayer(user: SessionUser | null, input: { userId?: unknown; action?: unknown }): Promise<{ done: true }> {
      await admin(user)
      const userId = Number(input?.userId)
      const player = Number.isInteger(userId) ? await db.ganj.getPlayer(userId) : null
      if (!player) throw new AppError('not_found')
      switch (input?.action) {
        case 'unlock': { const row = (await db.ganj.listStages(userId)).find((r) => r.stage === player.stage); if (row) await db.ganj.putStage(userId, { ...row, lockedUntil: null, streak: 0 }); break }
        case 'reset': await db.ganj.clear(userId); publicCache = null; break
        case 'exclude': await db.ganj.putPlayer({ ...player, excluded: true }); publicCache = null; break
        case 'include': await db.ganj.putPlayer({ ...player, excluded: false }); publicCache = null; break
        case 'unflag': await db.ganj.putPlayer({ ...player, flagged: false }); break
        default: throw new AppError('invalid_input')
      }
      return { done: true }
    },

    /** a sample copy of a stage with its answer: how the admin sees what a level means */
    async adminGanjPreview(user: SessionUser | null, input: { stage?: unknown; level?: unknown }): Promise<{ preview: { view: PuzzleView; solution: string; hints: string[]; intro: string; gear: { id: string; digit: number }[] } }> {
      await admin(user)
      const stage = Number(input?.stage), level = Number(input?.level)
      if (!Number.isInteger(stage) || stage < 1 || stage > STAGE_COUNT || !Number.isInteger(level) || level < 1 || level > 5) throw new AppError('invalid_input')
      const digits = GEAR.map((_, i) => ((i * 7 + 3) % 9) + 1)
      const made = makePuzzle(STAGE_DEFS[stage - 1].kind, seeded(randomToken(12), 'preview'), level, digits)
      return { preview: { view: made.view, solution: made.solution, hints: made.hints, intro: STAGE_DEFS[stage - 1].intro, gear: GEAR.map((g, i) => ({ id: g.id, digit: digits[i] })) } }
    },
  }
}
