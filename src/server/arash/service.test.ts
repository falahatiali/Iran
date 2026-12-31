/* The game's server on a real database: a run is begun by the server, judged from its input log, paid once, and
 * folded into progress, feathers, upgrades and boards. Cheating attempts (a made-up score, a run handed in faster
 * than it could be played, a second submit, someone else's run, a locked stage) change nothing. */
import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { test } from 'node:test'
import { AppError } from '../comments/errors'
import { openTestStore } from '../accounts/testkit'
import { playBot } from '../../lib/arash/bot'
import { STAGE_BY_KEY, type SiegeStage } from '../../lib/arash/content'
import type { ArashStart } from '../../lib/arash/model'
import { createArash, START_PER_10MIN, weekOf } from './service'
import { arashStore } from './store'

async function setup() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ih-arash-'))
  const db = await openTestStore(`file:${path.join(dir, 'c.db')}`)
  let clock = Date.UTC(2026, 11, 30, 12)
  let x = 7
  const user = async (email: string, name: string) => {
    await db.run('INSERT INTO users (email, display_name, created_at) VALUES (?, ?, ?)', [email, name, clock])
    return { id: Number((await db.get<{ id: number }>('SELECT id FROM users WHERE email = ?', [email]))!.id), displayName: name }
  }
  const arash = createArash({ store: arashStore(db), now: () => clock, seed: () => 4242, chance: () => { x = (Math.imul(x, 1664525) + 1013904223) >>> 0; return x / 2 ** 32 } })
  return { arash, db, user, tick: (ms: number) => { clock += ms } }
}
const rejects = (p: Promise<unknown>, code: string) => assert.rejects(p, (e: unknown) => e instanceof AppError && e.code === code, `expected ${code}`)
const play = (run: ArashStart, opts: { idle?: boolean } = {}) => playBot(STAGE_BY_KEY[run.stage] as SiegeStage, { seed: run.seed, levels: run.levels, soul: run.soul, people: run.people }, opts)
const one = async <T>(db: { get<R>(sql: string, args?: unknown[]): Promise<R | null> }, sql: string, args: unknown[] = []) => (await db.get<T>(sql, args))!

test('a won run: judged by the server, feathers paid once, progress, next stage and boards', async () => {
  const { arash, db, user, tick } = await setup()
  const sara = await user('sara@example.com', 'سارا کریمی')
  const home = await arash.home(sara)
  assert.deepEqual([home.name, home.title, home.feathers, home.stages.map((s) => s.open)], ['سارا', 'نوکمان', 0, [true, false, false, false, false]])
  await rejects(arash.start(sara, { stage: 'kharman' }), 'forbidden')
  await rejects(arash.start(sara, { stage: 'shab' }), 'not_found')

  const run = await arash.start(sara, { stage: 'amol' })
  assert.match(run.code, /^[a-z2-9]{12}$/)
  const { result, flat } = play(run)
  assert.equal(result.win, true)
  // handed in faster than it could have been played
  tick(5_000)
  const fast = await arash.start(sara, { stage: 'amol' })
  await rejects(arash.submit(sara, { code: fast.code, log: play(fast).flat }), 'invalid_input')
  assert.equal((await one<{ status: string }>(db, 'SELECT status FROM arash_runs WHERE code = ?', [fast.code])).status, 'rejected')

  tick(result.ticks * 1000 / 60)
  // a made-up score is noted and ignored
  const done = await arash.submit(sara, { code: run.code, log: flat, claimed: 999_999 })
  assert.deepEqual(done.result, result)
  assert.equal(done.fresh, result.feathers)
  assert.deepEqual([done.home.feathers, done.home.earned, done.home.totalScore], [3, 3, result.score])
  assert.deepEqual(done.home.stages.slice(0, 2).map((s) => [s.feathers, s.best, s.wins, s.open]), [[7, result.score, 1, true], [0, 0, 0, true]])
  assert.equal(Number((await one<{ n: number }>(db, "SELECT COUNT(*) AS n FROM arash_run_flags WHERE reason = 'score_mismatch'")).n), 1)
  const row = await one<Record<string, unknown>>(db, 'SELECT * FROM arash_runs WHERE code = ?', [run.code])
  assert.deepEqual([row.status, row.outcome, Number(row.score), Number(row.claimed_score), Number(row.ruleset_version)], ['verified', 'win', result.score, 999_999, 1])
  assert.match(String(row.uuid), /^[0-9a-f-]{36}$/)
  assert.ok(Number(row.updated_at) > 0)
  const kept = await one<{ payload: string; events: number }>(db, 'SELECT payload, events FROM arash_run_inputs WHERE run_id = ?', [row.id])
  assert.deepEqual(JSON.parse(kept.payload), flat)

  // a second submit, and someone else's submit, change nothing
  await rejects(arash.submit(sara, { code: run.code, log: flat }), 'duplicate')
  const nima = await user('nima@example.com', 'نیما')
  const theirs = await arash.start(sara, { stage: 'amol' })
  await rejects(arash.submit(nima, { code: theirs.code, log: flat }), 'not_found')

  // the same stage again pays no feather twice, and a worse run does not lower the best
  tick(10 * 60_000)
  const lost = play(theirs, { idle: true })
  const again = await arash.submit(sara, { code: theirs.code, log: lost.flat })
  assert.deepEqual([again.result.win, again.fresh, again.home.feathers, again.home.stages[0]!.best, again.home.stages[0]!.plays], [false, 0, 3, result.score, 2])
  assert.equal(Number((await one<{ n: number }>(db, 'SELECT COUNT(*) AS n FROM arash_ledger')).n), 3)

  const board = await arash.board(nima, { board: 'total' })
  assert.deepEqual(board.rows.map((r) => [r.rank, r.name, r.score]), [[1, 'سارا', result.score]])
  assert.equal(board.mine, null)
  assert.equal((await arash.board(sara, { board: 'stage:amol' })).rows[0]!.mine, true)
  assert.equal(Number((await one<{ n: number }>(db, 'SELECT COUNT(*) AS n FROM arash_standings WHERE period_key = ?', [`w:${weekOf(Date.UTC(2026, 11, 30))}`])).n), 1)
})

test('upgrades are paid in feathers, once, and never beyond what the player has', async () => {
  const { arash, user, tick } = await setup()
  const sara = await user('sara@example.com', 'سارا')
  await rejects(arash.upgrade(sara, { track: 'bow' }), 'forbidden')
  await rejects(arash.upgrade(sara, { track: 'wings' }), 'invalid_input')
  const run = await arash.start(sara, { stage: 'amol' })
  const { result, flat } = play(run)
  tick(result.ticks * 1000 / 60)
  await arash.submit(sara, { code: run.code, log: flat })

  let home = await arash.upgrade(sara, { track: 'bow' })
  assert.deepEqual([home.levels, home.feathers, home.earned], [{ bow: 1, string: 0, quiver: 0 }, 2, 3])
  home = await arash.upgrade(sara, { track: 'bow' })
  assert.deepEqual([home.levels.bow, home.feathers], [2, 0])
  await rejects(arash.upgrade(sara, { track: 'string' }), 'forbidden')
  // two at once: only what the feathers cover goes through
  const next = await arash.start(sara, { stage: 'amol' })
  assert.deepEqual(next.levels, { bow: 2, string: 0, quiver: 0 })
})

test('a malformed log is refused and flagged, a stale run expires, and starting is capped', async () => {
  const { arash, db, user, tick } = await setup()
  const sara = await user('sara@example.com', 'سارا')
  const bad = await arash.start(sara, { stage: 'amol' })
  tick(60_000)
  await rejects(arash.submit(sara, { code: bad.code, log: [5, 2, 0, 0, 1, 2, 0, 0] }), 'invalid_input')
  await rejects(arash.submit(sara, { code: 'nope', log: [] }), 'not_found')
  const stale = await arash.start(sara, { stage: 'amol' })
  tick(3 * 3600_000)
  await rejects(arash.submit(sara, { code: stale.code, log: [] }), 'expired')
  assert.equal(await arash.sweep(), 1)
  assert.equal((await one<{ status: string }>(db, 'SELECT status FROM arash_runs WHERE code = ?', [stale.code])).status, 'expired')
  for (let i = 0; i < START_PER_10MIN; i++) await arash.start(sara, { stage: 'amol' })
  await rejects(arash.start(sara, { stage: 'amol' }), 'too_many_requests')
})

test('weeks are ISO weeks', () => {
  assert.deepEqual([weekOf(Date.UTC(2026, 11, 31)), weekOf(Date.UTC(2027, 0, 3)), weekOf(Date.UTC(2027, 0, 4))], ['2026-53', '2026-53', '2027-01'])
})
