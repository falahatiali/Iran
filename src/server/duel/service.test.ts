/* The duel on a real SQLite file: making one, a friend's play, hidden scores before playing, one play per player,
 * scores counted by the server, caps and the sweep. */
import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { test } from 'node:test'
import { AppError } from '../comments/errors'
import { openStore } from '../comments/storage/sqlite/client'
import { duelQuestions } from '../../lib/duel/questions'
import { createDuels, KEEP_DAYS, MAKE_PER_DAY } from './service'
import { duelStore } from './store'

async function setup() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ih-duel-'))
  const db = await openStore(`file:${path.join(dir, 'c.db')}`)
  let clock = Date.UTC(2026, 11, 17, 12)
  let x = 1
  const duels = createDuels({ store: duelStore(db), now: () => clock, chance: () => { x = (Math.imul(x, 1664525) + 1013904223) >>> 0; return x / 2 ** 32 } })
  return { duels, tick: (ms: number) => { clock += ms } }
}
const A = 'player-aaaaaaaaaaaaaaaa', B = 'player-bbbbbbbbbbbbbbbb', C = 'player-cccccccccccccccc'
const rejects = (p: Promise<unknown>, code: string) => assert.rejects(p, (e: unknown) => e instanceof AppError && e.code === code, `expected ${code}`)

test('a duel: the host plays, a friend sees no scores until they play, and the server counts the answers', async () => {
  const { duels, tick } = await setup()
  const seed = 4242
  const right = duelQuestions(seed).map((q) => q.answer)
  const made = await duels.make({ player: A, seed, name: 'سارا ۱۲', picks: right.map((a, i) => (i === 0 ? -1 : a)), ms: 31_000 })
  assert.match(made.code, /^[a-z2-9]{7}$/)
  assert.deepEqual([made.played, made.players, made.host, made.plays[0].score, made.plays[0].name, made.plays[0].mine], [true, 1, 'سارا', 4, 'سارا', true])

  const before = await duels.get({ code: made.code, player: B })
  assert.deepEqual([before.played, before.players, before.host, before.plays.length, before.picks, before.seed], [false, 1, 'سارا', 0, null, seed])

  tick(60_000)
  // a made-up score is ignored: only the picks count
  const after = await duels.play({ code: made.code, player: B, name: 'نیما', picks: right, ms: 99_999_999, score: 0 } as never)
  assert.deepEqual(after.plays.map((p) => [p.name, p.score, p.ms, !!p.mine, !!p.host]), [['نیما', 5, 60_000, true, false], ['سارا', 4, 31_000, false, true]])
  assert.deepEqual(after.picks, right)
  await rejects(duels.play({ code: made.code, player: B, picks: right, ms: 1 }), 'duplicate')

  // equal scores: the faster first
  await duels.play({ code: made.code, player: C, picks: right, ms: 20_000 })
  assert.deepEqual((await duels.get({ code: made.code, player: A })).plays.map((p) => p.name), [null, 'نیما', 'سارا'])
  assert.equal((await duels.card(made.code))!.plays.length, 3)
})

test('what is not a duel or a play is refused, making is capped, and old duels are swept', async () => {
  const { duels, tick } = await setup()
  const picks = [0, 0, 0, 0, 0]
  await rejects(duels.get({ code: 'nope', player: A }), 'not_found')
  await rejects(duels.get({ code: 'abcdefg', player: A }), 'not_found')
  await rejects(duels.make({ player: 'short', seed: 5, picks, ms: 1 }), 'invalid_input')
  await rejects(duels.make({ player: A, seed: 0, picks, ms: 1 }), 'invalid_input')
  await rejects(duels.make({ player: A, seed: 5, picks: [0, 0], ms: 1 }), 'invalid_input')
  assert.equal(await duels.card('nope'), null)

  let last = ''
  for (let i = 0; i < MAKE_PER_DAY; i++) last = (await duels.make({ player: A, seed: 5 + i, picks, ms: 1 })).code
  await rejects(duels.make({ player: A, seed: 999, picks, ms: 1 }), 'too_many_requests')
  tick(25 * 3600_000)
  await duels.make({ player: A, seed: 999, picks, ms: 1 })

  tick(KEEP_DAYS * 24 * 3600_000)
  assert.ok(await duels.sweep() >= MAKE_PER_DAY)
  await rejects(duels.get({ code: last, player: A }), 'not_found')
})
