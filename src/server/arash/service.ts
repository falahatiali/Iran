/* «آرش کمانگیر» on the server. The page plays; the server decides. A run begins here (the server picks the seed and
 * writes down the player's loadout), the page sends back only what the player did, and the server plays that log
 * through the same simulation (src/lib/arash/sim.ts) and keeps its own result. A score the page claims is only
 * compared, never used. Feathers are ledger lines with idempotency keys, so nothing is paid twice. */
import { createHash, randomInt } from 'node:crypto'
import { AppError } from '../comments/errors'
import { firstName, tagOf } from '../../lib/leaderboard/rules'
import { ENGINE, gateOf, LEVEL_COST, MAX_LEVEL, PLAYABLE, RULESET, SIEGES, STAGE_BY_KEY, titleOf, TRACKS, type Levels, type Track } from '../../lib/arash/content'
import { CODE_ALPHABET, DIFFICULTY, FEATHER_CURRENCY, RUN_CODE, type ArashBoard, type ArashHome, type ArashResult, type ArashStart, type BoardRow } from '../../lib/arash/model'
import { parseLog, replay } from '../../lib/arash/replay'
import { HZ, type RunConfig } from '../../lib/arash/sim'
import type { Statement } from '../db/store'
import type { ArashStore, PlayerRow, ProgressRow, Verdict } from './store'

/** runs one player may begin in ten minutes */
export const START_PER_10MIN = 40
/** a run may be handed in this long after the longest it could have lasted (pauses, a slow phone) */
export const GRACE_MS = 30 * 60_000
/** a run that took less wall-clock time than this share of its simulated time was not played by hand */
export const MIN_PACE = 0.85
const BOARD_SIZE = 20

export interface ArashUser { id: number; displayName: string | null }
export interface ArashDeps {
  store: ArashStore
  now?: () => number
  /** a seed in [1, 2^31) */
  seed?: () => number
  /** a number in [0, 1), for run codes */
  chance?: () => number
}

const isBoard = (b: string) => b === 'total' || b === 'range' || (b.startsWith('stage:') && !!STAGE_BY_KEY[b.slice(6)] && STAGE_BY_KEY[b.slice(6)]!.mode !== 'soon')

/** ISO week of a moment, as «2026-53» */
export function weekOf(ms: number): string {
  const d = new Date(ms)
  const day = (d.getUTCDay() + 6) % 7
  const thu = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate() - day + 3))
  const first = new Date(Date.UTC(thu.getUTCFullYear(), 0, 4))
  const week = 1 + Math.round(((thu.getTime() - first.getTime()) / 86_400_000 - 3 + ((first.getUTCDay() + 6) % 7)) / 7)
  return `${thu.getUTCFullYear()}-${String(week).padStart(2, '0')}`
}

export function createArash({ store, now = Date.now, seed = () => randomInt(1, 0x7fffffff), chance = Math.random }: ArashDeps) {
  const newCode = () => Array.from({ length: 12 }, () => CODE_ALPHABET[Math.floor(chance() * CODE_ALPHABET.length)]).join('')
  let rulesetKnown = false

  async function levelsOf(playerId: number): Promise<Levels> {
    const got = await store.levels(playerId, 'track')
    return Object.fromEntries(TRACKS.map((t) => [t, Math.max(0, Math.min(MAX_LEVEL, got[t] ?? 0))])) as Levels
  }
  /** what the campaign has given the last arrow: the life kept in the sieges and the people saved there */
  function carry(progress: ProgressRow[]): { soul: number; people: number } {
    const by = new Map(progress.map((p) => [p.stageKey, p]))
    const soul = Math.round(SIEGES.reduce((a, s) => a + (by.get(s.key)?.bestLife ?? 0), 0) / SIEGES.length)
    const people = SIEGES.reduce((a, s) => a + Math.min(s.people, by.get(s.key)?.peopleSaved ?? 0), 0)
    return { soul: Math.max(0, Math.min(100, soul)), people }
  }
  const isOpen = (key: string, progress: ProgressRow[]): boolean => {
    const gate = gateOf(key)
    return !gate || progress.some((p) => p.stageKey === gate && (p.feathers & 1) === 1)
  }

  async function homeOf(u: ArashUser, p: PlayerRow): Promise<ArashHome> {
    const [progress, levels, feathers] = await Promise.all([store.progress(p.id, DIFFICULTY), levelsOf(p.id), store.balance(p.id, FEATHER_CURRENCY)])
    const by = new Map(progress.map((x) => [x.stageKey, x]))
    return {
      name: firstName(u.displayName), title: titleOf(p.feathersEarned), feathers, earned: p.feathersEarned, totalScore: p.totalScore, bestRange: p.bestRange, levels,
      stages: PLAYABLE.map((s) => { const x = by.get(s.key); return { key: s.key, feathers: x?.feathers ?? 0, best: x?.bestScore ?? 0, plays: x?.plays ?? 0, wins: x?.wins ?? 0, open: isOpen(s.key, progress) } }),
      ...carry(progress),
    }
  }
  const playerOf = async (u: ArashUser): Promise<PlayerRow> => {
    const p = await store.player(u.id, now())
    if (p.standing !== 'ok') throw new AppError('blocked')
    return p
  }

  return {
    async home(u: ArashUser): Promise<ArashHome> {
      return homeOf(u, await playerOf(u))
    },

    /** Begins a run of an open stage and hands the page what it needs to play it. */
    async start(u: ArashUser, input: { stage: unknown; build?: unknown; device?: unknown }): Promise<ArashStart> {
      const stage = typeof input.stage === 'string' ? STAGE_BY_KEY[input.stage] : undefined
      if (!stage || stage.mode === 'soon') throw new AppError('not_found')
      const t = now()
      const p = await playerOf(u)
      const progress = await store.progress(p.id, DIFFICULTY)
      if (!isOpen(stage.key, progress)) throw new AppError('forbidden')
      if (await store.startedSince(p.id, t - 10 * 60_000) >= START_PER_10MIN) throw new AppError('too_many_requests')
      if (!rulesetKnown) { await store.upsertRuleset(RULESET, ENGINE, t); rulesetKnown = true }
      const cfg: RunConfig = { seed: seed(), levels: await levelsOf(p.id), ...carry(progress) }
      const row = {
        playerId: p.id, stageKey: stage.key, difficulty: DIFFICULTY, mode: 'campaign', seed: cfg.seed, ruleset: RULESET, engine: ENGINE,
        build: typeof input.build === 'string' ? input.build.slice(0, 40) : null, device: typeof input.device === 'string' ? input.device.slice(0, 12) : null,
        loadout: JSON.stringify({ levels: cfg.levels, soul: cfg.soul, people: cfg.people }), now: t, expiresAt: t + Math.ceil(stage.maxTicks * 1000 / HZ) + GRACE_MS,
      }
      let code = newCode()
      for (let i = 0; !(await store.insertRun({ ...row, code })); i++) {
        if (i >= 5) throw new AppError('too_many_requests')
        code = newCode()
      }
      return { code, stage: stage.key, seed: cfg.seed, levels: cfg.levels, soul: cfg.soul, people: cfg.people, ruleset: RULESET }
    },

    /** Judges a finished run from its input log. A run is judged once. */
    async submit(u: ArashUser, input: { code: unknown; log: unknown; claimed?: unknown }): Promise<ArashResult> {
      if (typeof input.code !== 'string' || !RUN_CODE.test(input.code)) throw new AppError('not_found')
      const t = now()
      const p = await playerOf(u)
      const run = await store.run(input.code)
      if (!run || run.playerId !== p.id) throw new AppError('not_found')
      if (run.status !== 'started') throw new AppError('duplicate')
      if (run.expiresAt != null && t > run.expiresAt) throw new AppError('expired')
      const stage = STAGE_BY_KEY[run.stageKey]
      // a run of rules this server no longer carries cannot be judged here
      if (!stage || stage.mode === 'soon' || run.ruleset !== RULESET || run.engine !== ENGINE) throw new AppError('expired')
      if (!(await store.claim(run.id, t))) throw new AppError('duplicate')

      const wallMs = t - run.startedAt
      const claimed = Number.isInteger(input.claimed) ? Math.max(0, Math.min(1e9, input.claimed as number)) : null
      const log = parseLog(input.log, stage.maxTicks)
      if (!log) {
        await store.reject(run.id, 'bad_log', wallMs, claimed, t)
        await store.flag(run.id, p.id, 'bad_log', 2, {}, t)
        throw new AppError('invalid_input')
      }
      const loadout = JSON.parse(run.loadout) as { levels: Levels; soul: number; people: number }
      const result = replay(stage, { seed: run.seed, levels: loadout.levels, soul: loadout.soul, people: loadout.people }, log)
      if (wallMs < result.ticks * 1000 / HZ * MIN_PACE - 2000) {
        await store.reject(run.id, 'too_fast', wallMs, claimed, t)
        await store.flag(run.id, p.id, 'too_fast', 3, { wallMs, ticks: result.ticks }, t)
        throw new AppError('invalid_input')
      }

      const payload = JSON.stringify(input.log)
      const v: Verdict = {
        runId: run.id, outcome: result.win ? 'win' : 'loss', claimed, score: result.score, feathers: result.feathers, life: result.life, objective: result.objective,
        people: result.people, range: result.range, waves: result.waves, ticks: result.ticks, shots: result.shots, hits: result.hits, heads: result.heads,
        trues: result.trues, kills: result.kills, comboMax: result.comboMax, wallMs, events: log.length, sha: createHash('sha256').update(payload).digest('hex'), now: t,
      }
      const before = (await store.progress(p.id, run.difficulty)).find((x) => x.stageKey === run.stageKey)
      const fresh = result.feathers & ~(before?.feathers ?? 0)
      const stmts: Statement[] = [store.lock(p.id, t), ...store.verdict(v, payload), store.foldProgress(p.id, run.stageKey, run.difficulty, v), store.foldPlayer(p.id, v)]
      for (const bit of [1, 2, 4]) {
        if (!(fresh & bit)) continue
        stmts.push(store.line({ playerId: p.id, currency: FEATHER_CURRENCY, delta: 1, reason: 'stage_feather', refKind: 'run', refKey: run.code, idem: `feather:${p.id}:${run.stageKey}:${run.difficulty}:${bit}`, now: t }))
      }
      stmts.push(store.rebalance(p.id, FEATHER_CURRENCY, t))
      if (result.score > 0) {
        stmts.push(store.stand(`stage:${run.stageKey}`, 'all', p.id, result.score, run.id, t), store.stand(`stage:${run.stageKey}`, `w:${weekOf(t)}`, p.id, result.score, run.id, t), store.standTotal(p.id, t))
      }
      if (result.range > 0) stmts.push(store.stand('range', 'all', p.id, result.range, run.id, t))
      await store.tx(stmts)
      if (claimed != null && claimed !== result.score) await store.flag(run.id, p.id, 'score_mismatch', 1, { claimed, score: result.score }, t)

      return { result, fresh, before: before?.bestScore ?? 0, home: await homeOf(u, await playerOf(u)) }
    },

    /** One more level of a track, paid in feathers. */
    async upgrade(u: ArashUser, input: { track: unknown }): Promise<ArashHome> {
      const track = TRACKS.find((x) => x === input.track) as Track | undefined
      if (!track) throw new AppError('invalid_input')
      const t = now()
      const p = await playerOf(u)
      const level = (await levelsOf(p.id))[track]
      if (level >= MAX_LEVEL) throw new AppError('invalid_input')
      const cost = LEVEL_COST[level]!
      const idem = `track:${p.id}:${track}:${level + 1}`
      await store.tx([
        store.lock(p.id, t),
        // written only when the feathers are there at this moment, inside the transaction
        store.line({ playerId: p.id, currency: FEATHER_CURRENCY, delta: -cost, reason: 'upgrade', refKind: 'track', refKey: `${track}:${level + 1}`, idem, now: t },
          'AND (SELECT COALESCE(SUM(delta), 0) FROM arash_ledger WHERE player_id = ? AND currency = ?) >= ?', [p.id, FEATHER_CURRENCY, cost]),
        store.levelUp(p.id, 'track', track, level + 1, idem, t),
        store.rebalance(p.id, FEATHER_CURRENCY, t),
      ])
      if (!(await store.hasLine(idem))) throw new AppError('forbidden')
      return homeOf(u, p)
    },

    async board(u: ArashUser | null, input: { board?: unknown }): Promise<ArashBoard> {
      const board = typeof input.board === 'string' && isBoard(input.board) ? input.board : 'total'
      const lines = await store.board(board, 'all', BOARD_SIZE)
      const rows: BoardRow[] = lines.map((l, i) => ({ rank: i + 1, name: firstName(l.name), tag: tagOf(l.userId), title: titleOf(l.feathers), score: l.score, ...(u && l.userId === u.id ? { mine: true } : {}) }))
      let mine = rows.find((r) => r.mine) ?? null
      if (u && !mine) {
        const p = await store.player(u.id, now())
        const place = await store.place(board, 'all', p.id)
        if (place) mine = { rank: place.rank, name: firstName(u.displayName), tag: tagOf(u.id), title: titleOf(p.feathersEarned), score: place.score, mine: true }
      }
      return { board, rows, mine }
    },

    /** closes runs nobody handed in */
    sweep: () => store.expire(now()),
  }
}
export type Arash = ReturnType<typeof createArash>
