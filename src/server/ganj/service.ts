/* «گنج‌نامه»: the rules of the road. A puzzle is never stored: it is made again, the same, from a secret kept in the
 * database, the traveller's id, the stage, the copy number and the stage's level. So every traveller has their own
 * puzzle, nothing about an answer ever leaves the server, and a wrong answer costs time (1, 5, 30 minutes, then six
 * hours and a fresh copy). docs/ganjnameh.md has the whole design. */
import { AppError } from '../comments/errors'
import { randomToken } from '../comments/crypto'
import type { SessionUser } from '../comments/service'
import type { GanjPlayer, GanjSetting, GanjStage } from '../comments/storage/types'
import type { AccountContext } from '../accounts/context'
import { firstName } from '../../lib/leaderboard/rules'
import { GEAR, HINTS_PER_KHAN, KHANS, MODES, SIG, STAGE_COUNT, STOPS, effectiveLevel, khanOf, titleOf, type AdminGanjAttempt, type AdminGanjOverview, type AdminGanjPlayer, type GanjHallRow, type GanjPrize, type GanjPublic, type GanjState, type PuzzleKind, type PuzzleView } from '../../lib/ganj/types'
import { makePuzzle, type Made } from './puzzles'
import { seeded } from './rng'
import { STAGE_DEFS } from './stages'
import { can } from '../../lib/staff'

export const GANJ = {
  /** the wait after the 1st, 2nd, 3rd and 4th wrong answer in a row; the 4th also brings a fresh copy of the puzzle */
  cool: [60_000, 5 * 60_000, 30 * 60_000, 6 * 3600_000],
  /** answers per traveller per hour, whatever the locks say */
  rate: 40,
  /** calls of the state per traveller per hour */
  reads: 600,
  /** calls of the admin's side per admin per hour */
  adminCalls: 1200,
  /** fair play: the running suspicion at which a traveller is warned (once), the mark of one solve from which,
   * after the warning, that solve earns nothing, and the points taken away with it */
  warnAt: 6, deductFrom: 4, fine: 10,
  /** what the answer of the copied text is worth: a warning at once, and points the next time */
  trap: 6,
} as const

/** How much one right answer looks like an answer brought from elsewhere. It reads only what the server measured
 * (the time) and three yes-or-no marks from the page. One mark alone is small: leaving the tab for a calculator or
 * solving fast is what honest people do. Copying the puzzle, leaving and coming back with the answer in a minute is
 * what this is for. */
export function suspicionOf(a: { ms: number; minMs: number; kind: PuzzleKind; level: number; firstTry: boolean; sig: number }): number {
  let s = 0
  const pace = paceMs(a.kind, a.level)
  // faster than reading it; or right at the first try in less than half of what a quick person needs; or right at
  // the first try within a quick person's time after having been away
  if (a.ms < a.minMs) s += 3
  else if (a.firstTry && a.level >= 2 && a.ms < pace / 2) s += 2
  else if (a.firstTry && a.level >= 2 && a.ms < pace && a.sig & SIG.away) s += 1
  if (a.sig & SIG.copied) s += 2
  if (a.sig & SIG.away) s += 1
  if (a.sig & SIG.pasted) s += 2
  if (a.sig & SIG.copied && a.sig & SIG.away) s += 1
  return s
}
/** points for a solved stop: ten a level, less two for each wrong answer and three for each hint, never under two */
export const pointsOf = (level: number, wrong: number, hints: number) => Math.max(2, 10 * level - 2 * wrong - 3 * hints)

const DAY = 24 * 3600_000

/** the name of the secret every puzzle of this season grows from, and the labels it is mixed with */
export const GANJ_SECRET = 'ganj_season_1'
export const puzzleLabel = (userId: number, stage: number, variant: number, level: number) => `p:${userId}:${stage}:${variant}:${level}`
export const gearLabel = (userId: number, khan = 1) => (khan === 1 ? `gear:${userId}` : `gear:${userId}:${khan}`)
export const sealLabel = (userId: number) => `seals:${userId}`
/** the six seals a traveller carries to the last door */
const SEALS = KHANS.slice(0, 6).map((k) => ({ id: `seal${k.id}`, name: `مُهر ${k.name}` }))
const six = (secret: string, label: string) => { const r = seeded(secret, label); return GEAR.map(() => r.between(1, 9)) }

/** One traveller's copy of one stop. Nothing is stored: the same secret, traveller, stop, copy number and level
 * always give the same puzzle. */
export function puzzleFor(secret: string, userId: number, stage: number, variant: number, level: number): Made {
  const def = STAGE_DEFS[stage - 1]
  const rng = seeded(secret, puzzleLabel(userId, stage, variant, level))
  return def.final
    ? makePuzzle(def.kind, rng, level, six(secret, sealLabel(userId)), { items: SEALS, word: 'مُهر' })
    : makePuzzle(def.kind, rng, level, six(secret, gearLabel(userId, khanOf(stage))), { flavor: def.flavor })
}

/** The copy that goes to the clipboard when the puzzle's text is copied: the same kind of puzzle with other numbers
 * and another answer. Whoever sends this answer solved the copied text and not the puzzle on the page. The pouring
 * puzzle has many right answers and is left out. */
export function decoyFor(secret: string, userId: number, stage: number, variant: number, level: number): Made | null {
  const def = STAGE_DEFS[stage - 1]
  if (def.kind === 'skins') return null
  const real = puzzleFor(secret, userId, stage, variant, level)
  for (let k = 0; k < 4; k++) {
    const rng = seeded(secret, `${puzzleLabel(userId, stage, variant, level)}:decoy:${k}`)
    const m = def.final
      ? makePuzzle(def.kind, rng, level, six(secret, sealLabel(userId)), { items: SEALS, word: 'مُهر' })
      : makePuzzle(def.kind, rng, level, six(secret, gearLabel(userId, khanOf(stage))), { flavor: def.flavor })
    if (!real.judge(m.answer) && !m.judge(real.answer)) return m
  }
  return null
}

/** how long a quick person needs for a kind of puzzle at level 1, in seconds; a level multiplies it */
const PACE: Record<PuzzleKind, number> = { cipher: 120, lock: 90, scales: 90, guards: 90, skins: 60, bridge: 90, seal: 90, paths: 60, ages: 90, cycles: 60, tiles: 90, zebra: 150 }
export const paceMs = (kind: PuzzleKind, level: number) => PACE[kind] * level * 1000

export function ganjService(ctx: Pick<AccountContext, 'db' | 'now' | 'rl'>) {
  const { db, now, rl } = ctx
  let secret: Promise<string> | null = null
  const key = () => (secret ??= db.secrets.getOrCreate(GANJ_SECRET, randomToken(48)))
  let publicCache: { at: number; value: GanjPublic } | null = null

  const settings = async () => {
    const held = new Map((await db.ganj.listSettings()).map((x) => [x.stage, x]))
    return STAGE_DEFS.map((d): GanjSetting => held.get(d.id) ?? { stage: d.id, level: d.level, closed: false })
  }
  // a made puzzle is kept for a while: making one again gives the same thing, only slower
  const made = new Map<string, Made>()
  const puzzleOf = async (userId: number, row: GanjStage, level: number): Promise<Made> => {
    const label = puzzleLabel(userId, row.stage, row.variant, level)
    let m = made.get(label)
    if (!m) {
      m = puzzleFor(await key(), userId, row.stage, row.variant, level)
      if (made.size >= 600) made.delete(made.keys().next().value!)
      made.set(label, m)
    }
    return m
  }
  const decoys = new Map<string, Made | null>()
  const decoyOf = async (userId: number, row: GanjStage, level: number): Promise<Made | null> => {
    const label = puzzleLabel(userId, row.stage, row.variant, level)
    let m = decoys.get(label)
    if (m === undefined) {
      m = decoyFor(await key(), userId, row.stage, row.variant, level)
      if (decoys.size >= 600) decoys.delete(decoys.keys().next().value!)
      decoys.set(label, m)
    }
    return m
  }
  const prizeOf = (stage: number): GanjPrize => {
    const pos = ((stage - 1) % STOPS) + 1
    if (stage === STAGE_COUNT) return { kind: 'treasure', id: 'treasure', name: 'گنج' }
    if (pos === STOPS) return { kind: 'seal', id: 'seal', name: `مُهر ${KHANS[khanOf(stage) - 1].name}` }
    return { kind: 'tool', id: GEAR[pos - 1].id, name: GEAR[pos - 1].name }
  }
  const fresh = (stage: number, at: number): GanjStage => ({ stage, variant: 0, openedAt: at, solvedAt: null, wrong: 0, streak: 0, hints: 0, lockedUntil: null, points: 0 })
  /** a stop solved before points were kept (points -1) counts by its level */
  const scoreOf = (player: GanjPlayer, rows: GanjStage[]) => Math.max(0, rows.filter((r) => r.solvedAt != null).reduce((sum, r) => sum + (r.points < 0 ? legacy(r) : r.points), 0) - player.penalty)
  const legacy = (r: GanjStage) => (r.points < 0 ? 10 * STAGE_DEFS[r.stage - 1].level : 0)
  let hallCache: { at: number; value: GanjHallRow[] } | null = null
  const finderNumbers = (players: GanjPlayer[]) => new Map(players.filter((p) => p.finishedAt != null && !p.excluded).sort((a, b) => a.finishedAt! - b.finishedAt! || a.userId - b.userId).map((p, i) => [p.userId, i + 1]))
  const must = (user: SessionUser | null) => { if (!user) throw new AppError('unauthorized'); if (user.blocked) throw new AppError('blocked'); return user }
  /** The admin's side answers `not_found` to everyone else, signed in or not: it does not say that it exists. Every
   * call is checked here, on the server, against the session (a member of the panel's team with content.manage), and counted. */
  const admin = async (user: SessionUser | null) => {
    if (!user || !can(user.staff, 'content.manage') || user.blocked) throw new AppError('not_found')
    const bucket = `ganj:admin:${user.id}`
    if (await rl.exceeded(bucket, GANJ.adminCalls, 3_600_000)) throw new AppError('too_many_requests', { retryAfter: 600 })
    await rl.hit(bucket)
    return user
  }

  async function view(userId: number, player: GanjPlayer | null): Promise<GanjState> {
    const t = now()
    if (!player) return { started: false, stage: 0, khan: 1, pos: 1, finished: false, mode: 1, level: 0, score: 0, title: titleOf(1), caution: 0, finderNo: null, decoy: null, road: [], gear: [], seals: [], intro: '', puzzle: null, tale: null, prize: null, lockedUntil: null, wrong: 0, hintsLeft: HINTS_PER_KHAN, hints: [], closed: false, now: t }
    const all = await db.ganj.listStages(userId)
    const secret = await key()
    const finished = player.stage > STAGE_COUNT
    const khan = khanOf(player.stage), first = (khan - 1) * STOPS
    const rows = all.filter((r) => khanOf(r.stage) === khan)
    const digits = six(secret, gearLabel(userId, khan))
    const road = rows.map((r) => { const d = STAGE_DEFS[r.stage - 1]; return { id: r.stage - first, place: d.place, title: d.title, solved: r.solvedAt != null } })
    const gear = rows.filter((r) => r.solvedAt != null && r.stage - first <= GEAR.length).map((r) => ({ id: GEAR[r.stage - first - 1].id, digit: digits[r.stage - first - 1] }))
    const sealDigits = six(secret, sealLabel(userId))
    const seals = SEALS.map((x, i) => ({ khan: i + 1, name: x.name, digit: sealDigits[i] })).filter((x) => all.some((r) => r.stage === x.khan * STOPS && r.solvedAt != null))
    const hintsUsed = rows.reduce((s, r) => s + r.hints, 0)
    const last = all.filter((r) => r.solvedAt != null).reduce<GanjStage | null>((best, r) => (!best || r.stage > best.stage ? r : best), null)
    const row = all.find((r) => r.stage === player.stage && r.solvedAt == null)
    let puzzle: PuzzleView | null = null, decoy: PuzzleView | null = null, hints: string[] = [], closed = false, level = 0
    if (row) {
      const set = (await settings())[row.stage - 1]
      closed = set.closed
      level = effectiveLevel(set.level, player.mode)
      if (!closed) { const m = await puzzleOf(userId, row, level); puzzle = m.view; hints = m.hints.slice(0, row.hints); decoy = (await decoyOf(userId, row, level))?.view ?? null }
    }
    return {
      started: true, stage: player.stage, khan, pos: finished ? STOPS + 1 : player.stage - first, finished, mode: player.mode, level, score: scoreOf(player, all), title: titleOf(player.stage), caution: player.penalty > 0 ? 2 : player.warned ? 1 : 0,
      finderNo: finished ? finderNumbers(await db.ganj.listPlayers()).get(userId) ?? null : null, road, gear, seals,
      intro: row ? STAGE_DEFS[row.stage - 1].intro : '', puzzle, decoy, tale: last ? STAGE_DEFS[last.stage - 1].tale : null, prize: last ? prizeOf(last.stage) : null,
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
      publicCache = { at: t, value: { travellers: players.length, sealed: players.filter((p) => p.stage > STOPS && !p.excluded).length, found: players.filter((p) => p.finishedAt != null && !p.excluded).length, foundHard: players.filter((p) => p.finishedAt != null && !p.excluded && p.mode === 2).length } }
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
    async ganjStart(user: SessionUser | null, input?: { mode?: unknown }): Promise<{ state: GanjState }> {
      const u = must(user)
      let player = await db.ganj.getPlayer(u.id)
      if (!player) {
        const t = now()
        const mode = input?.mode === undefined ? 1 : Number(input.mode)
        if (!MODES.some((m) => m.id === mode)) throw new AppError('invalid_input')
        player = { userId: u.id, startedAt: t, lastAt: t, stage: 1, mode, finishedAt: null, flagged: false, excluded: false, suspicion: 0, warned: false, penalty: 0 }
        await db.ganj.putPlayer(player)
        await db.ganj.putStage(u.id, fresh(1, t))
        publicCache = null
      }
      return { state: await view(u.id, player!) }
    },

    /** A traveller may make the road easier at any stop, never harder: the mode they end with is the easiest they
     * used. The stop they stand on gets the puzzle of its new level; a lock that is running keeps running. */
    async ganjMode(user: SessionUser | null, input: { mode?: unknown }): Promise<{ state: GanjState }> {
      const u = must(user)
      const player = await db.ganj.getPlayer(u.id)
      if (!player) throw new AppError('not_found')
      const mode = Number(input?.mode)
      if (!MODES.some((m) => m.id === mode) || mode > player.mode || player.stage > STAGE_COUNT) throw new AppError('invalid_input')
      const next = { ...player, mode }
      if (mode !== player.mode) await db.ganj.putPlayer(next)
      return { state: await view(u.id, next) }
    },

    async ganjAnswer(user: SessionUser | null, input: { answer?: unknown; sig?: unknown }): Promise<{ result: 'right' | 'wrong' | 'locked' | 'closed' | 'done'; notice?: 'warn' | 'deduct'; trap?: true; state: GanjState }> {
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
      const level = effectiveLevel(set.level, player.mode)
      const ok = (await puzzleOf(u.id, row, level)).judge(answer)
      const ms = Math.max(0, t - Math.max(row.openedAt, row.lockedUntil ?? 0))
      // the answer of the text that goes to the clipboard: this traveller solved the copy, somewhere else
      const trapped = !ok && !!(await decoyOf(u.id, row, level))?.judge(answer)
      const sig = ((Number.isInteger(input?.sig) ? Number(input.sig) : 0) & (SIG.copied | SIG.away | SIG.pasted)) | (trapped ? SIG.decoy : 0)
      await db.ganj.addAttempt({ userId: u.id, stage: player.stage, at: t, ok, ms, sig })
      if (ok) {
        // fair play: a warning first, and only after it a solve that looks brought from elsewhere earns nothing
        const mark = suspicionOf({ ms, minMs: def.minMs, kind: def.kind, level, firstTry: row.wrong === 0, sig })
        const suspicion = Math.max(0, player.suspicion + mark - 2)
        // after the warning: a solve that looks brought from elsewhere, or a lighter one while the pattern goes on
        const deduct = player.warned && (mark >= GANJ.deductFrom || (mark >= GANJ.deductFrom - 1 && player.suspicion >= GANJ.warnAt))
        const warn = !player.warned && suspicion >= GANJ.warnAt
        await db.ganj.putStage(u.id, { ...row, solvedAt: t, lockedUntil: null, points: deduct ? 0 : pointsOf(level, row.wrong, row.hints) })
        const next = player.stage + 1
        const moved: GanjPlayer = {
          ...player, stage: next, lastAt: t, finishedAt: next > STAGE_COUNT ? t : null, flagged: player.flagged || t - row.openedAt < def.minMs,
          suspicion, warned: player.warned || warn, penalty: player.penalty + (deduct ? GANJ.fine : 0),
        }
        await db.ganj.putPlayer(moved)
        if (next <= STAGE_COUNT) await db.ganj.putStage(u.id, fresh(next, t))
        publicCache = null
        hallCache = null
        return { result: 'right', ...(deduct ? { notice: 'deduct' as const } : warn ? { notice: 'warn' as const } : {}), state: await view(u.id, moved) }
      }
      const streak = row.streak + 1
      const renew = streak >= GANJ.cool.length
      await db.ganj.putStage(u.id, { ...row, wrong: row.wrong + 1, streak: renew ? 0 : streak, variant: renew ? row.variant + 1 : row.variant, lockedUntil: t + GANJ.cool[Math.min(streak, GANJ.cool.length) - 1] })
      const after: GanjPlayer = trapped
        ? { ...player, lastAt: t, suspicion: player.suspicion + GANJ.trap, warned: true, penalty: player.penalty + (player.warned ? GANJ.fine : 0) }
        : { ...player, lastAt: t }
      await db.ganj.putPlayer(after)
      if (trapped) hallCache = null
      return { result: 'wrong', ...(trapped ? { notice: player.warned ? 'deduct' as const : 'warn' as const, trap: true as const } : {}), state: await view(u.id, after) }
    },

    /** the travellers with the most points; the finders carry their number (no account needed) */
    async ganjHall(): Promise<{ hall: GanjHallRow[] }> {
      const t = now()
      if (hallCache && t - hallCache.at < 60_000) return { hall: hallCache.value }
      const players = (await db.ganj.listPlayers()).filter((p) => !p.excluded && p.stage > 1)
      const rows = await db.ganj.allStages()
      const numbers = finderNumbers(players)
      const top = players.map((p) => ({ p, score: scoreOf(p, rows.filter((r) => r.userId === p.userId)) }))
        .sort((a, b) => b.score - a.score || a.p.lastAt - b.p.lastAt || a.p.userId - b.p.userId).slice(0, 20)
      const users = new Map((await db.users.findByIds(top.map((x) => x.p.userId))).map((x) => [x.id, x]))
      hallCache = { at: t, value: top.map(({ p, score }) => { const x = users.get(p.userId); return { name: firstName(x?.displayName), khan: khanOf(p.stage), score, mode: p.mode, title: titleOf(p.stage), finderNo: numbers.get(p.userId) ?? null } }) }
      return { hall: hallCache.value }
    },

    /** spends one «چراغ» on the stage the traveller stands on */
    async ganjHint(user: SessionUser | null): Promise<{ state: GanjState }> {
      const u = must(user)
      const player = await db.ganj.getPlayer(u.id)
      if (!player) throw new AppError('not_found')
      const rows = (await db.ganj.listStages(u.id)).filter((r) => khanOf(r.stage) === khanOf(player.stage))
      const row = rows.find((r) => r.stage === player.stage && r.solvedAt == null)
      if (row && rows.reduce((s, r) => s + r.hints, 0) < HINTS_PER_KHAN) {
        const set = (await settings())[row.stage - 1]
        if (!set.closed && row.hints < (await puzzleOf(u.id, row, effectiveLevel(set.level, player.mode))).hints.length) await db.ganj.putStage(u.id, { ...row, hints: row.hints + 1 })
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
              id: d.id, khan: khanOf(d.id), kind: d.kind, place: d.place, title: d.title, level: set[d.id - 1].level, closed: set[d.id - 1].closed,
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
          userId: p.userId, name: x?.displayName ?? x?.username ?? '', email: x?.email ?? '', stage: p.stage, mode: p.mode, score: scoreOf(p, mine), suspicion: p.suspicion, warned: p.warned, penalty: p.penalty,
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
        case 'reset': await db.ganj.clear(userId); publicCache = null; hallCache = null; break
        case 'exclude': await db.ganj.putPlayer({ ...player, excluded: true }); publicCache = null; hallCache = null; break
        case 'include': await db.ganj.putPlayer({ ...player, excluded: false }); publicCache = null; hallCache = null; break
        case 'unflag': await db.ganj.putPlayer({ ...player, flagged: false }); break
        // the admin's word over the machine's: no suspicion, no warning, and the points given back
        case 'forgive': await db.ganj.putPlayer({ ...player, flagged: false, suspicion: 0, warned: false, penalty: 0 }); hallCache = null; break
        default: throw new AppError('invalid_input')
      }
      return { done: true }
    },

    /** a sample copy of a stage with its answer: how the admin sees what a level means */
    async adminGanjPreview(user: SessionUser | null, input: { stage?: unknown; level?: unknown }): Promise<{ preview: { view: PuzzleView; solution: string; hints: string[]; intro: string } }> {
      await admin(user)
      const stage = Number(input?.stage), level = Number(input?.level)
      if (!Number.isInteger(stage) || stage < 1 || stage > STAGE_COUNT || !Number.isInteger(level) || level < 1 || level > 5) throw new AppError('invalid_input')
      // a throwaway secret and traveller: a sample, never anyone's real copy
      const m = puzzleFor(randomToken(12), 0, stage, 0, level)
      return { preview: { view: m.view, solution: m.solution, hints: m.hints, intro: STAGE_DEFS[stage - 1].intro } }
    },
  }
}
