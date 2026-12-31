/* The tables on a real SQLite file: arena points (losses count), the riddle and quiz judged again by the server, the
 * browser-reported games capped per day, names reduced to a first name, blocked readers left out. */
import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { test } from 'node:test'
import { openTestStore } from '../accounts/testkit'
import { createLeaderboard } from './service'
import { figureFor } from '../daily/chistan'
import { puzzleNumber } from '../../lib/chistan/game'
import { dailyQuiz, judgeQuiz } from '../retention/quiz'
import { isoDate, tehranToday } from '../../lib/daily/calendar'

const NOW = Date.UTC(2026, 11, 26, 12) // Saturday 26 Dec 2026 noon UTC (a Tehran Saturday)
const DAY = 86_400_000

async function setup() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ih-lb-'))
  const db = await openTestStore(`file:${path.join(dir, 'c.db')}`)
  const user = async (name: string, blocked = 0): Promise<number> => {
    await db.run('INSERT INTO users (email, display_name, created_at, blocked) VALUES (?, ?, ?, ?)', [`${Math.random()}@example.com`, name, NOW, blocked])
    const r = await db.get<{ id: number }>('SELECT MAX(id) AS id FROM users')
    return Number(r!.id)
  }
  const lb = createLeaderboard(db, () => NOW)
  return { db, user, lb }
}

async function result(db: Awaited<ReturnType<typeof setup>>['db'], game: string, gid: number, userId: number, won: number, points: number, at = NOW - 1000) {
  await db.run(`INSERT INTO arena_results (game, game_id, user_id, opp_id, vs, level, won, mult, how, points, at) VALUES (?, ?, ?, NULL, 'bot', 2, ?, 1, 'bear', ?, ?)`, [game, gid, userId, won, points, at])
}

test('arena points add up with losses, show a first name only and skip blocked readers', async () => {
  const s = await setup()
  const a = await s.user('علی فلاحتی'); const b = await s.user('سارا'); const blocked = await s.user('بد', 1)
  await result(s.db, 'nard', 1, a, 1, 10); await result(s.db, 'nard', 2, a, 0, -4); await result(s.db, 'nard', 3, a, 1, 10)
  await result(s.db, 'nard', 4, b, 0, -4)
  await result(s.db, 'nard', 5, blocked, 1, 10)
  await result(s.db, 'nard', 6, a, 1, 10, NOW - 20 * DAY) // an old win: all time only
  const board = await s.lb.board('nard', b)
  assert.deepEqual(board.all.map((r) => [r.name, r.points, r.wins, r.games]), [['علی', 26, 3, 4], ['سارا', -4, 0, 1]])
  assert.deepEqual(board.week.map((r) => [r.name, r.points]), [['علی', 16], ['سارا', -4]])
  assert.equal(board.all[1].me, true)
  assert.equal(board.all[0].title, 'نوآموز')
  assert.ok(!JSON.stringify(board).includes('فلاحتی'))
})

test('the riddle is judged again by the server: a made-up win earns nothing, a late sync earns nothing', async () => {
  const s = await setup()
  const u = await s.user('نیما'); const liar = await s.user('دروغگو'); const late = await s.user('دیرآمده')
  const today = isoDate(tehranToday(new Date(NOW)))
  const answer = figureFor(puzzleNumber(today)).ruler.id
  const put = (uid: number, day: string, data: unknown, at = NOW) =>
    s.db.run(`INSERT INTO game_days (user_id, game, day, progress, done, data, updated_at) VALUES (?, 'chistan', ?, 1, 1, ?, ?)`, [uid, day, JSON.stringify(data), at])
  await put(u, today, { guesses: [{ id: 'nonexistent-x' }, { id: answer, correct: true }], won: true, done: true })
  await put(liar, today, { guesses: [{ id: 'nonexistent-x', correct: true }], won: true, done: true })
  const old = isoDate(tehranToday(new Date(NOW - 10 * DAY)))
  await put(late, old, { guesses: [{ id: answer, correct: true }], won: true, done: true }, NOW)
  const board = await s.lb.board('chistan', null)
  assert.deepEqual(board.all.map((r) => [r.name, r.points]), [['نیما', 8]])
})

test('the quiz counts the right answer from the server, not the browser\'s claim', async () => {
  const s = await setup()
  const u = await s.user('کیان'); const v = await s.user('مینا')
  const today = isoDate(tehranToday(new Date(NOW)))
  const ymd = tehranToday(new Date(NOW))
  const q = dailyQuiz(ymd)
  if (!q) return // no question for the day: nothing to judge
  const right = q.options.find((o) => judgeQuiz(ymd, o)?.correct)!
  const wrong = q.options.find((o) => o !== right)!
  const put = (uid: number, choice: number, correct: boolean) =>
    s.db.run(`INSERT INTO game_days (user_id, game, day, progress, done, data, updated_at) VALUES (?, 'quiz', ?, 1, 1, ?, ?)`, [uid, today, JSON.stringify({ choice, correct }), NOW])
  await put(u, right, true)
  await put(v, wrong, true) // claims a right answer for a wrong choice
  const board = await s.lb.board('quiz', null)
  assert.deepEqual(board.all.map((r) => [r.name, r.points]), [['کیان', 3], ['مینا', -1]])
})

test('browser-reported rounds are limited to a few a day and very short ones do not count', async () => {
  const s = await setup()
  const u = await s.user('پگاه')
  for (let i = 0; i < 5; i++) await s.db.run(`INSERT INTO game_plays (play_key, game_id, player_key, user_id, mode, outcome, score, duration_ms, created_at, finished_at) VALUES (?, 'order', 'k', ?, 'daily', 'win', 5, 20000, ?, ?)`, [`k${i}`, u, NOW - 5000 + i, NOW])
  await s.db.run(`INSERT INTO game_plays (play_key, game_id, player_key, user_id, mode, outcome, score, duration_ms, created_at, finished_at) VALUES ('fast', 'mapgame', 'k', ?, 'solo', 'completed', 10, 900, ?, ?)`, [u, NOW - 4000, NOW])
  const order = await s.lb.board('order', null)
  assert.deepEqual(order.all.map((r) => [r.points, r.games]), [[9, 3]]) // three rounds of +3
  assert.equal((await s.lb.board('mapgame', null)).all.length, 0)
})

test('a map game practice round or endless run, reported without a score, never reaches the table', async () => {
  const s = await setup()
  const u = await s.user('سارا')
  const put = (key: string, score: number | null, at: number) =>
    s.db.run(`INSERT INTO game_plays (play_key, game_id, player_key, user_id, mode, outcome, score, moves_count, duration_ms, created_at, finished_at) VALUES (?, 'mapgame', 'k', ?, 'solo', 'completed', ?, 10, 60000, ?, ?)`, [key, u, score, at, NOW])
  await put('endless', null, NOW - 9000)
  await put('practice', null, NOW - 8000)
  assert.equal((await s.lb.board('mapgame', null)).all.length, 0)
  // an ordinary round after them still counts, and the two above did not use up the day's two rounds
  const t = await setup()
  const w = await t.user('سارا')
  for (const [key, score, at] of [['e1', null, NOW - 9000], ['e2', null, NOW - 8000], ['r1', 9, NOW - 7000], ['r2', 7, NOW - 6000]] as const)
    await t.db.run(`INSERT INTO game_plays (play_key, game_id, player_key, user_id, mode, outcome, score, moves_count, duration_ms, created_at, finished_at) VALUES (?, 'mapgame', 'k', ?, 'solo', 'completed', ?, 10, 60000, ?, ?)`, [key, w, score, at, NOW])
  assert.deepEqual((await t.lb.board('mapgame', null)).all.map((r) => [r.points, r.games]), [[8, 2]])
})

test('the overall table sums the games', async () => {
  const s = await setup()
  const u = await s.user('رها')
  await result(s.db, 'nard', 1, u, 1, 10); await result(s.db, 'morris', 2, u, 0, -4)
  const o = await s.lb.overall(u, ['nard', 'dooz'], false)
  assert.deepEqual(o.rows.map((r) => [r.name, r.points, r.me]), [['رها', 6, true]])
})

test('c0043 gives old losses their points once, leaves draws, wins and newer rows alone, and is safe to run twice', async () => {
  const { MIGRATIONS } = await import('../comments/storage/sqlite/schema')
  const m = MIGRATIONS.find((x) => x.version === 'c0043_arena_loss_points')!
  const s = await setup()
  const u = await s.user('کاوه')
  const old = 1798502400000 - 5 * DAY
  const ins = (id: number, vs: string, level: number, won: number, how: string, at: number) =>
    s.db.run(`INSERT INTO arena_results (game, game_id, user_id, opp_id, vs, level, won, mult, how, points, at) VALUES ('nard', ?, ?, NULL, ?, ?, ?, 1, ?, 0, ?)`, [id, u, vs, level, won, how, at])
  await ins(1, 'human', 0, 0, 'bear', old); await ins(2, 'bot', 1, 0, 'bear', old); await ins(3, 'bot', 2, 0, 'resign', old); await ins(4, 'bot', 3, 0, 'bear', old)
  await ins(5, 'human', 0, 0, 'draw', old); await ins(6, 'human', 0, 1, 'bear', old); await ins(7, 'human', 0, 0, 'bear', 1798502400000 + DAY)
  for (let i = 0; i < 2; i++) await s.db.run(m.up)
  const rows = await s.db.all<{ game_id: number; points: number }>('SELECT game_id, points FROM arena_results ORDER BY game_id')
  assert.deepEqual(rows.map((r) => Number(r.points)), [-4, -2, -1, 0, 0, 0, 0])
})
