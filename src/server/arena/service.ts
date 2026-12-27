/* The games arena: tables, seats, links, presence and points. A table is one row (state as JSON plus a version), so
 * every request reads it, plays on it and writes it back only if nobody else wrote first. Nothing lives in memory
 * that a restart or the other blue/green container could lose: the memory here is only a way to wake a waiting
 * request sooner than its next look at the database.
 *
 * The rules of the lifecycle:
 *  - a link is a table's code; whoever opens it takes the free seat once, later visitors only watch;
 *  - every request of a seated player is a sign of life; with none for IDLE_MINUTES the table closes, and a player
 *    who owes a move while the other is still there forfeits;
 *  - the server judges every action (and timed turn expirations); the page only asks;
 *  - a game earns points when it was really played (see scoreOf). */
import { randomBytes, randomInt } from 'node:crypto'
import { EventEmitter } from 'node:events'
import { AppError } from '../comments/errors'
import { IDLE_MINUTES, ONLINE_SECONDS, POINTS, titleFor } from '../../lib/arena/types'
import { LOSS } from '../../lib/leaderboard/rules'
import type { ArenaEndReason, ArenaMode, ArenaPlayer, ArenaStatus, ArenaView, Board3, GameId, MyGame, Standing } from '../../lib/arena/types'
import type { NardState } from '../../lib/nard/game'
import type { Seat } from '../../lib/nard/rules'
import { moduleOf, type GameModule } from './modules'
import type { ArenaStore, GameRow, Line, ResultRow } from './store'

export interface Player { id: number; displayName: string | null }

export interface ArenaDeps {
  store: ArenaStore
  now?: () => number
  die?: () => number
  /** a number in [0, 1) */
  chance?: () => number
  code?: () => string
  /** tests that play whole games in one instant turn the flood limits off */
  unlimited?: boolean
}

const DAY = 24 * 3600_000
const TEHRAN = 3.5 * 3600_000
const ALPHABET = '23456789abcdefghjkmnpqrstuvwxyz'
const BOT_NAMES = ['', 'رایانه، تازه‌کار', 'رایانه، میانه', 'رایانه، استاد']
const FALLBACK = 'بازیکن'

const freshCode = (): string => {
  const b = randomBytes(8)
  let out = ''
  for (const x of b) out += ALPHABET[x % ALPHABET.length]
  return out
}

/** the start of the Persian week (Saturday, Tehran time) that holds t */
export function weekStart(t: number): number {
  const local = t + TEHRAN
  const day = Math.floor(local / DAY)
  const dow = (new Date(day * DAY).getUTCDay() + 1) % 7 // Saturday = 0
  return (day - dow) * DAY - TEHRAN
}

export function createArena(deps: ArenaDeps) {
  const { store } = deps
  const now = deps.now ?? Date.now
  const die = deps.die ?? (() => randomInt(1, 7))
  const chance = deps.chance ?? (() => randomInt(0, 2 ** 30) / 2 ** 30)
  const makeCode = deps.code ?? freshCode
  const idleMs = IDLE_MINUTES * 60_000
  const bus = new EventEmitter()
  bus.setMaxListeners(0)

  const hits = new Map<string, number[]>()
  function limit(key: string, max: number, windowMs: number) {
    if (deps.unlimited) return
    const t = now()
    const list = (hits.get(key) ?? []).filter((x) => t - x < windowMs)
    if (list.length >= max) { hits.set(key, list); throw new AppError('too_many_requests') }
    list.push(t)
    hits.set(key, list)
  }
  const holding = new Map<number, number>()

  const seatOf = (g: GameRow, userId: number): Seat | -1 => (g.seat0 === userId ? 0 : g.seat1 === userId ? 1 : -1)
  const seenOf = (g: GameRow, seat: Seat) => (seat === 0 ? g.seen0 : g.seen1)
  const parse = (g: GameRow, mod: GameModule): unknown | null => {
    try { const s = JSON.parse(g.state); return mod.sound(s) ? s : null } catch { return null }
  }

  async function touch(g: GameRow, userId: number): Promise<void> {
    const seat = seatOf(g, userId)
    if (seat === -1 || g.status === 'over' || g.status === 'closed') return
    await store.seen(g.id, seat, now(), now() - 10_000)
  }

  // ----- finishing a table -----

  async function scoreOf(g: GameRow, state: unknown, mod: GameModule, how: string, winner: Seat | null, mult: number): Promise<ResultRow[]> {
    const turns = mod.turns(state)
    const completed = how === 'bear' || how === 'win' || how === 'draw'
    // a game that stopped early via resign/timeout before each side had played twice earns nothing
    if (!completed && (turns[0] < 2 || turns[1] < 2)) return []
    const at = now()
    const rows: ResultRow[] = []
    const m = how === 'bear' ? mult : 1
    for (const seat of [0, 1] as Seat[]) {
      const uid = seat === 0 ? g.seat0 : g.seat1
      if (uid == null) continue
      const won = winner !== null && seat === winner
      const oppId = seat === 0 ? g.seat1 : g.seat0
      let points = 0
      if (won && g.mode === 'bot') {
        const wins = await store.botWinsSince(uid, g.game, at - DAY)
        if (wins < POINTS.botPerDay) points = (POINTS.bot[g.level] ?? 0) * m
      } else if (won && oppId != null) {
        const same = await store.pairWinsSince(uid, oppId, g.game, at - DAY)
        if (same < POINTS.pairPerDay) points = POINTS.human * m
      } else if (!won && winner !== null) {
        // a loss takes a few points, but never more than LOSS.perDay in a day in one game
        const lost = g.mode === 'bot' ? LOSS.bot[g.level] ?? 0 : LOSS.human
        const room = Math.max(0, LOSS.perDay - (await store.lossSince(uid, g.game, at - DAY)))
        points = -Math.min(lost, room) || 0
      }
      rows.push({ game: g.game, gameId: g.id, userId: uid, oppId: g.mode === 'bot' ? null : oppId, vs: g.mode === 'bot' ? 'bot' : 'human', level: g.level, won, mult: m, how, points, at })
    }
    return rows
  }

  async function conclude(g: GameRow, mod: GameModule, state: unknown, reason: 'bear' | 'resign' | 'timeout' | 'win' | 'draw'): Promise<boolean> {
    const r = mod.result(state)
    if (!r) return false
    const rows = await scoreOf(g, state, mod, reason, r.winner, r.mult)
    const ok = await store.finish(g, { state: JSON.stringify(state), status: 'over', endedAt: now(), endReason: reason, winner: r.winner, mult: r.mult, now: now() }, rows)
    if (ok) bus.emit(g.code)
    return ok
  }

  async function close(g: GameRow, reason: 'idle'): Promise<GameRow> {
    const ok = await store.save(g, { state: g.state, status: 'closed', endedAt: now(), endReason: reason, now: now() })
    if (ok) bus.emit(g.code)
    return (await store.byCode(g.code)) ?? g
  }

  /** Close what has gone quiet and advance timed turns that expired. Safe to call at any time. */
  async function settle(g: GameRow): Promise<GameRow> {
    if (g.status !== 'waiting' && g.status !== 'playing') return g
    const t = now()
    if (g.status === 'waiting') return t - Math.max(g.seen0, g.createdAt) > idleMs ? close(g, 'idle') : g
    const mod = moduleOf(g.game)
    const state = parse(g, mod)
    if (state == null) return close(g, 'idle')

    // Advance turn-timer games (e.g. Moshaereh 30s turn clock) authoritatively on the server
    if (mod.tick) {
      const ticked = mod.tick(state, t, chance)
      if (ticked.changed) {
        let next = ticked.state
        if (g.mode === 'bot' && !mod.result(next) && mod.turnOf(next) === 1) {
          next = mod.bot(next, 1, g.level as 1 | 2 | 3, chance, die, t)
        }
        const res = mod.result(next)
        if (res) {
          await conclude(g, mod, next, res.how)
        } else if (await store.save(g, { state: JSON.stringify(next), status: 'playing', now: t })) {
          bus.emit(g.code)
        }
        return (await store.byCode(g.code)) ?? g
      }
    }

    if (t - g.updatedAt <= idleMs) return g
    const away = (seat: Seat) => t - seenOf(g, seat) > idleMs
    if (g.mode === 'bot') return away(0) ? close(g, 'idle') : g
    if (away(0) && away(1)) return close(g, 'idle')
    const turn = mod.turnOf(state)
    if (turn != null && away(turn)) {
      const next = mod.resign(state, turn, die)
      if (!(await conclude(g, mod, next, 'timeout'))) return (await store.byCode(g.code)) ?? g
      return (await store.byCode(g.code)) ?? g
    }
    return g
  }

  // ----- what a page sees -----

  async function toView(g: GameRow, viewer: Player | null): Promise<ArenaView<unknown, unknown>> {
    const mod = moduleOf(g.game)
    const state = parse(g, mod)
    const t = now()
    const seat = viewer ? seatOf(g, viewer.id) : -1
    const online = (s: Seat) => t - seenOf(g, s) <= ONLINE_SECONDS * 1000
    const awards = g.status === 'over' ? await store.resultsOf(g.id) : []
    const awardOf = (uid: number | null) => (uid == null || g.status !== 'over' ? null : awards.find((a) => a.userId === uid)?.points ?? 0)
    const p0: ArenaPlayer = { name: g.name0 || FALLBACK, online: online(0), bot: false, award: awardOf(g.seat0) }
    let p1: ArenaPlayer | null = g.seat1 != null || g.status !== 'waiting' ? { name: g.name1 || FALLBACK, online: online(1), bot: false, award: awardOf(g.seat1) } : null
    if (g.mode === 'bot') p1 = { name: BOT_NAMES[g.level] ?? BOT_NAMES[2], online: true, bot: true, award: null }
    let idleAt: number | null = null
    if (g.status === 'waiting') idleAt = Math.max(g.seen0, g.createdAt) + idleMs
    else if (g.status === 'playing' && state != null) {
      const turn = mod.turnOf(state)
      idleAt = Math.max(g.updatedAt, turn == null ? 0 : seenOf(g, turn)) + idleMs
      if (g.mode === 'bot') idleAt = Math.max(g.updatedAt, g.seen0) + idleMs
    }
    const canJoin = !!viewer && g.status === 'waiting' && g.mode !== 'bot' && seat === -1 && g.seat1 == null && g.seat0 !== viewer.id
    return {
      code: g.code, game: g.game as GameId, mode: g.mode, level: g.level, status: g.status, seat, canJoin,
      players: [p0, p1], version: g.version, now: t, idleAt,
      endReason: (g.endReason as ArenaEndReason | null) ?? null,
      state,
      legal: seat !== -1 && g.status === 'playing' && state != null ? mod.legal(state, seat) : [],
    }
  }

  async function load(code: string): Promise<GameRow> {
    if (typeof code !== 'string' || !/^[a-z0-9]{6,12}$/.test(code)) throw new AppError('not_found')
    const g = await store.byCode(code)
    if (!g) throw new AppError('not_found')
    return settle(g)
  }

  async function newCode(): Promise<string> {
    for (let i = 0; i < 5; i++) { const c = makeCode(); if (!(await store.peek(c))) return c }
    throw new AppError('too_many_requests')
  }

  async function activeCount(u: Player): Promise<number> {
    const live = await Promise.all((await store.activeFor(u.id)).map((g) => settle(g)))
    return live.filter((g) => g.status === 'waiting' || g.status === 'playing').length
  }

  const api = {
    async create(u: Player, input: { game: string; mode: string; level?: number }): Promise<ArenaView<NardState>> {
      limit('create:' + u.id, 12, 10 * 60_000)
      const mod = moduleOf(input.game)
      if (input.mode !== 'friend' && input.mode !== 'bot') throw new AppError('invalid_input')
      const level = input.mode === 'bot' ? Number(input.level) : 0
      if (input.mode === 'bot' && ![1, 2, 3].includes(level)) throw new AppError('invalid_input')
      if ((await activeCount(u)) >= 6) throw new AppError('too_many_games')
      const t = now()
      let state = mod.create(die, t, chance, input.mode === 'bot')
      if (input.mode === 'bot' && mod.turnOf(state) === 1) state = mod.bot(state, 1, level as 1 | 2 | 3, chance, die, t)
      const code = await newCode()
      await store.insertGame({ code, game: input.game, mode: input.mode, level, status: input.mode === 'bot' ? 'playing' : 'waiting', seat0: u.id, seat1: null, state: JSON.stringify(state), now: t })
      return toView((await store.byCode(code))!, u) as Promise<ArenaView<NardState>>
    },

    async join(u: Player, code: string): Promise<ArenaView<NardState>> {
      limit('open:' + u.id, 90, 60_000)
      for (let i = 0; i < 3; i++) {
        let g = await load(code)
        if (seatOf(g, u.id) === -1 && g.status === 'waiting' && g.mode !== 'bot' && g.seat1 == null && g.seat0 !== u.id) {
          const mod = moduleOf(g.game)
          const t = now()
          if (await store.sit(g, u.id, JSON.stringify(mod.create(die, t, chance, true)), t)) { bus.emit(g.code); g = (await store.byCode(g.code))! }
          else continue
        }
        await touch(g, u.id)
        return toView(g, u) as Promise<ArenaView<NardState>>
      }
      throw new AppError('game_closed')
    },

    async view(u: Player, code: string): Promise<ArenaView<NardState>> {
      limit('open:' + u.id, 90, 60_000)
      const g = await load(code)
      await touch(g, u.id)
      return toView(g, u) as Promise<ArenaView<NardState>>
    },

    /** public read-only snapshot for share cards (never exposes private ids) */
    async publicSnapshot(code: string): Promise<{ game: GameId; status: ArenaStatus; players: [string, string]; state: unknown; endReason: string | null; winner: number | null } | null> {
      if (typeof code !== 'string' || !/^[a-z0-9]{6,12}$/.test(code)) return null
      const g = await store.byCode(code)
      if (!g) return null
      const mod = moduleOf(g.game)
      const state = parse(g, mod)
      if (!state) return null
      const p0 = g.name0 || FALLBACK
      const p1 = g.mode === 'bot' ? (BOT_NAMES[g.level] ?? BOT_NAMES[2]) : (g.name1 || FALLBACK)
      return { game: g.game as GameId, status: g.status, players: [p0, p1], state, endReason: g.endReason, winner: g.winner }
    },

    async act(u: Player, code: string, raw: unknown): Promise<ArenaView<NardState>> {
      limit('act:' + u.id, 120, 60_000)
      for (let i = 0; i < 4; i++) {
        const g = await load(code)
        const seat = seatOf(g, u.id)
        if (seat === -1) throw new AppError('forbidden')
        if (g.status === 'over') throw new AppError('game_over')
        if (g.status !== 'playing') throw new AppError('game_closed')
        const mod = moduleOf(g.game)
        const state = parse(g, mod)
        if (state == null) { await close(g, 'idle'); throw new AppError('game_closed') }
        const action = mod.parse(raw) as { type?: string }
        const t = now()
        let next = action.type === 'resign' ? mod.resign(state, seat, die) : mod.act(state, seat, action, die, t)
        if (g.mode === 'bot' && !mod.result(next) && mod.turnOf(next) === 1) next = mod.bot(next, 1, g.level as 1 | 2 | 3, chance, die, t)
        await store.seen(g.id, seat, t, t)
        if (mod.result(next)) {
          if (await conclude(g, mod, next, mod.result(next)!.how)) return toView((await store.byCode(g.code))!, u) as Promise<ArenaView<NardState>>
        } else if (await store.save(g, { state: JSON.stringify(next), status: 'playing', now: t })) {
          bus.emit(g.code)
          return toView((await store.byCode(g.code))!, u) as Promise<ArenaView<NardState>>
        }
      }
      throw new AppError('too_many_requests')
    },

    async changed(u: Player, code: string, version: number, ms: number): Promise<boolean> {
      if ((holding.get(u.id) ?? 0) >= 6) throw new AppError('too_many_requests')
      holding.set(u.id, (holding.get(u.id) ?? 0) + 1)
      try {
        let g = await load(code)
        if (g.version !== version) return true
        await touch(g, u.id)
        const mod = moduleOf(g.game)
        const parsed = parse(g, mod)
        const nextTick = parsed && mod.nextTickAt ? mod.nextTickAt(parsed) : null
        const deadline = nextTick ? Math.min(Date.now() + ms, Math.max(Date.now() + 200, nextTick + 120)) : Date.now() + ms
        for (;;) {
          const p = await store.peek(code)
          if (!p) return true
          if (p.version !== version) return true
          const left = deadline - Date.now()
          if (left <= 0) break
          await new Promise<void>((resolve) => {
            const done = () => { clearTimeout(timer); bus.off(code, done); resolve() }
            const timer = setTimeout(done, Math.min(700, left))
            bus.once(code, done)
          })
        }
        g = await load(code)
        return g.version !== version
      } finally {
        const k = (holding.get(u.id) ?? 1) - 1
        if (k <= 0) holding.delete(u.id); else holding.set(u.id, k)
      }
    },

    // ----- a random opponent -----

    async queue(u: Player, game: string): Promise<{ code: string | null }> {
      limit('queue:' + u.id, 30, 10 * 60_000)
      const mod = moduleOf(game)
      if ((await activeCount(u)) >= 6) throw new AppError('too_many_games')
      const t = now()
      for (let i = 0; i < 3; i++) {
        const mate = await store.queueFind(u.id, game, t - 12_000)
        if (mate == null) break
        const code = await newCode()
        const a = chance() < 0.5
        await store.insertGame({ code, game, mode: 'random', level: 0, status: 'playing', seat0: a ? mate : u.id, seat1: a ? u.id : mate, state: JSON.stringify(mod.create(die, t, chance, true)), now: t })
        if (await store.queueClaim(mate, code)) { await store.queueLeave(u.id); return { code } }
        const orphan = await store.byCode(code)
        if (orphan) await store.removeGame(orphan.id)
      }
      await store.queueJoin(u.id, game, t)
      return { code: null }
    },

    async queueStatus(u: Player): Promise<{ waiting: boolean; code: string | null; seconds: number }> {
      limit('queue-look:' + u.id, 60, 60_000)
      const q = await store.queueGet(u.id)
      if (!q) return { waiting: false, code: null, seconds: 0 }
      if (q.code) { await store.queueLeave(u.id); return { waiting: false, code: q.code, seconds: 0 } }
      await store.queueTouch(u.id, now())
      return { waiting: true, code: null, seconds: Math.floor((now() - q.since) / 1000) }
    },

    async queueLeave(u: Player): Promise<void> { await store.queueLeave(u.id) },

    // ----- the lobby, standings and housekeeping -----

    async lobby(u: Player, game: string): Promise<{ active: MyGame[]; counts: { playing: number; waiting: number } }> {
      const live = await Promise.all((await store.activeFor(u.id)).map((g) => settle(g)))
      const mod = moduleOf(game)
      const active: MyGame[] = live.filter((g) => g.game === game && (g.status === 'waiting' || g.status === 'playing')).map((g) => {
        const seat = seatOf(g, u.id) as Seat
        const state = parse(g, mod)
        const opp = seat === 0 ? (g.mode === 'bot' ? BOT_NAMES[g.level] : g.name1) : g.name0
        return { code: g.code, mode: g.mode as ArenaMode, status: g.status as ArenaStatus, opponent: g.status === 'waiting' ? null : opp || FALLBACK, updatedAt: g.updatedAt, yourTurn: state != null && mod.turnOf(state) === seat }
      })
      return { active, counts: await store.counts(game) }
    },

    async standings(u: Player | null, game: string): Promise<Board3> {
      const t = now()
      const gid = game as GameId
      const lines = async (since: number) => cached(game + ':' + since, () => store.lines(game, since, 20))
      const dress = (ls: Line[]): Standing[] => ls.map((l, i) => ({
        rank: i + 1, name: l.name || FALLBACK, points: l.points, games: l.games, wins: l.wins, gammons: l.gammons,
        title: titleFor(l.points, gid).title, me: !!u && l.userId === u.id,
      }))
      const [all, week] = await Promise.all([lines(0), lines(weekStart(t))])
      let me: Board3['me'] = null
      if (u) {
        const m = await store.mine(u.id, game)
        const ti = titleFor(m.points, gid)
        me = { rank: m.points > 0 ? m.above + 1 : 0, points: m.points, games: m.games, wins: m.wins, title: ti.title, next: ti.next }
      }
      return { all: dress(all), week: dress(week), me }
    },

    async sweep(): Promise<{ settled: number; pruned: number }> {
      const t = now()
      const stale = await store.quiet(t - idleMs)
      for (const g of stale) await settle(g)
      await store.queuePrune(t - 60_000)
      for (const [k, list] of hits) { const live = list.filter((x) => t - x < 10 * 60_000); if (live.length) hits.set(k, live); else hits.delete(k) }
      const pruned = await store.prune(t - 30 * DAY)
      return { settled: stale.length, pruned }
    },
  }

  const memo = new Map<string, { at: number; v: Line[] }>()
  async function cached(key: string, fn: () => Promise<Line[]>): Promise<Line[]> {
    const hit = memo.get(key)
    if (hit && now() - hit.at < 20_000) return hit.v
    const v = await fn()
    memo.set(key, { at: now(), v })
    if (memo.size > 12) memo.delete(memo.keys().next().value as string)
    return v
  }

  return api
}
export type Arena = ReturnType<typeof createArena>
