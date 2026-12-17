/* The Friday cup on a real SQLite file, with a clock the test moves. */
import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { test } from 'node:test'
import { AppError } from '../comments/errors'
import { openStore } from '../comments/storage/sqlite/client'
import { cupQuestions, cupStart, type CupQuestion } from '../../lib/cup/model'
import { createCup } from './service'
import { cupStore } from './store'

const WEEK = '2026-12-18'
const OPEN = cupStart(WEEK)!
async function setup() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ih-cup-'))
  const store = cupStore(await openStore(`file:${path.join(dir, 'c.db')}`))
  let clock = OPEN - 3600_000
  let x = 7
  const cup = createCup({ store, now: () => clock, chance: () => { x = (Math.imul(x, 1664525) + 1013904223) >>> 0; return x / 2 ** 32 } })
  return { cup, store, at: (ms: number) => { clock = ms }, tick: (ms: number) => { clock += ms } }
}
const P = (c: string) => `player-${c.repeat(16)}`
const rejects = (p: Promise<unknown>, code: string) => assert.rejects(p, (e: unknown) => e instanceof AppError && e.code === code, `expected ${code}`)
/** the picks that get `n` right, found from the seed the server keeps */
async function picksFor(store: Awaited<ReturnType<typeof setup>>['store'], open: CupQuestion[], n: number) {
  const qs = cupQuestions((await store.knownSeed(WEEK))!)
  assert.deepEqual(qs.map((q) => q.q), open.map((q) => q.q))
  return qs.map((q, i) => (i < n ? q.answer : (q.answer + 1) % q.options.length))
}

test('before the doors open there is nothing to enter and no board', async () => {
  const { cup } = await setup()
  const s = await cup.state({ player: P('a') })
  assert.deepEqual([s.clock.live, s.clock.next.week, s.playing, s.mine, s.last], [null, WEEK, 0, null, null])
  await rejects(cup.enter({ player: P('a') }), 'game_closed')
  assert.equal(await cup.board({ week: WEEK }), null)
  assert.equal(await cup.practice({ week: WEEK }), null)
  await rejects(cup.state({ player: 'x' }), 'invalid_input')
})

test('a cup: questions without answers, the server clock, one play each, a board closed until you finish, then medals', async () => {
  const { cup, store, at, tick } = await setup()
  at(OPEN + 5_000)
  const a = await cup.enter({ player: P('a'), name: 'سارا' })
  assert.equal(a.questions.length, 10)
  assert.ok(a.questions.every((q) => !('answer' in q) && !('fact' in q)))
  assert.deepEqual([a.week, a.startedAt, a.end], [WEEK, OPEN + 5_000, OPEN + 600_000])
  // coming in again: the same questions, the same clock
  tick(10_000)
  const again = await cup.enter({ player: P('a'), name: 'کس دیگر' })
  assert.deepEqual([again.startedAt, again.questions.map((q) => q.q)], [a.startedAt, a.questions.map((q) => q.q)])
  const b = await cup.enter({ player: P('b'), name: 'نیما' })
  await cup.enter({ player: P('c') })
  assert.deepEqual(b.questions, a.questions)
  assert.equal((await cup.state({ player: P('a') })).playing, 3)
  assert.deepEqual((await cup.state({ player: P('a') })).mine, { startedAt: OPEN + 5_000, done: false })

  // the board is closed to those who have not finished
  assert.deepEqual((await cup.board({ week: WEEK, player: P('a') }))!.top, [])

  tick(50_000) // a: 60 s after coming in
  const ra = await cup.answer({ player: P('a'), week: WEEK, picks: await picksFor(store, a.questions, 8) })
  assert.deepEqual([ra.row.score, ra.row.ms, ra.row.rank, ra.players, ra.final, ra.row.name], [8, 60_000, 1, 1, false, 'سارا'])
  assert.equal(ra.answers.length, 10)
  assert.match(ra.row.pub, /^[a-z2-9]{10}$/)
  await rejects(cup.answer({ player: P('a'), week: WEEK, picks: await picksFor(store, a.questions, 10) }), 'duplicate')
  await rejects(cup.enter({ player: P('a') }), 'duplicate')

  tick(20_000) // b: 70 s after coming in, the same score, slower
  const rb = await cup.answer({ player: P('b'), week: WEEK, picks: await picksFor(store, a.questions, 8) })
  assert.deepEqual([rb.row.score, rb.row.ms, rb.row.rank], [8, 70_000, 2])
  tick(100_000) // c: slow, but more right
  const rc = await cup.answer({ player: P('c'), week: WEEK, picks: await picksFor(store, a.questions, 9) })
  assert.deepEqual([rc.row.score, rc.row.rank, rc.row.ms], [9, 1, 170_000])
  await rejects(cup.answer({ player: P('z'), week: WEEK, picks: [] }), 'not_found')
  await rejects(cup.answer({ player: P('c'), week: '2026-12-25', picks: [] }), 'not_found')

  const open = (await cup.board({ week: WEEK, player: P('a') }))!
  assert.deepEqual(open.top.map((r) => [r.rank, r.name, r.score, !!r.mine]), [[1, null, 9, false], [2, 'سارا', 8, true], [3, 'نیما', 8, false]])
  assert.deepEqual([open.final, open.mine?.rank, open.players], [false, 2, 3])
  // a stranger sees how many, not who
  assert.deepEqual((await cup.board({ week: WEEK }))!.top, [])
  assert.deepEqual((await cup.mine({ player: P('a'), week: WEEK }))!.picks.length, 10)
  assert.equal(await cup.mine({ player: P('z'), week: WEEK }), null)

  // d comes in at the last minute and hands in within the grace; e is too late
  at(OPEN + 590_000)
  const d = await cup.enter({ player: P('d') })
  await cup.enter({ player: P('e') })
  at(OPEN + 600_000 + 10_000)
  const rd = await cup.answer({ player: P('d'), week: WEEK, picks: await picksFor(store, d.questions, 10) })
  assert.deepEqual([rd.row.rank, rd.row.ms, rd.final], [1, 20_000, true])
  at(OPEN + 600_000 + 16_000)
  await rejects(cup.answer({ player: P('e'), week: WEEK, picks: await picksFor(store, d.questions, 10) }), 'game_closed')
  await rejects(cup.enter({ player: P('f') }), 'game_closed')

  // closed: the board is open to all, the waiting room shows the podium, practice gives the answers
  const done = (await cup.board({ week: WEEK }))!
  assert.deepEqual([done.final, done.players, done.top.map((r) => r.score)], [true, 4, [10, 9, 8, 8]])
  const s = await cup.state({ player: P('a') })
  assert.deepEqual([s.clock.live, s.clock.next.week, s.last?.top.length, s.last?.mine?.rank, s.mine], [null, '2026-12-25', 3, 3, null])
  const pr = (await cup.practice({ week: WEEK }))!
  assert.deepEqual([pr.questions.length, pr.answers.length], [10, 10])
  const card = (await cup.card(WEEK, ra.row.pub))!
  assert.deepEqual([card.row.rank, card.row.name, card.players, card.final, 'mine' in card.row], [3, 'سارا', 4, true, false])
  assert.equal(await cup.card(WEEK, 'zzzzzzzzzz'), null)
  assert.equal(await cup.card('2026-12-19', ra.row.pub), null)

  at(OPEN + 54 * 7 * 86_400_000)
  assert.equal(await cup.sweep(), 1)
  assert.equal(await cup.practice({ week: WEEK }), null)
})
