/* The arena's table lifecycle on a real SQLite file: seats and links, presence and idle closing, points and caps,
 * the line for a random opponent, and a whole game from both seats through the same calls the page makes. */
import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { test } from 'node:test'
import { AppError } from '../comments/errors'
import { openTestStore } from '../accounts/testkit'
import { IDLE_MINUTES } from '../../lib/arena/types'
import { openingFresh } from '../../lib/nard/game'
import { applyStep, startBoard } from '../../lib/nard/rules'
import { createArena, weekStart, type Player } from './service'
import { arenaStore } from './store'

function seeded(seed: number) {
  let x = seed >>> 0
  const next = () => { x = (Math.imul(x, 1664525) + 1013904223) >>> 0; return x / 2 ** 32 }
  return { next, die: () => Math.floor(next() * 6) + 1 }
}

async function setup(seed = 1, unlimited = true) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ih-arena-'))
  const db = await openTestStore(`file:${path.join(dir, 'c.db')}`)
  let clock = Date.UTC(2026, 11, 13, 12)
  const r = seeded(seed)
  const store = arenaStore(db)
  let n = 0
  const arena = createArena({ store, now: () => clock, die: r.die, chance: r.next, code: () => `tbl${String(++n).padStart(5, '0')}`, unlimited })
  const user = async (name: string): Promise<Player> => {
    await db.run('INSERT INTO users (email, display_name, created_at) VALUES (?, ?, ?)', [`${name}@example.com`, name, clock])
    const row = await db.get<{ id: number }>('SELECT id FROM users WHERE email = ?', [`${name}@example.com`])
    return { id: Number(row!.id), displayName: name }
  }
  return { arena, db, store, user, tick: (ms: number) => { clock += ms }, now: () => clock }
}
type S = Awaited<ReturnType<typeof setup>>

const MIN = 60_000
async function rejects(p: Promise<unknown>, code: string) {
  await assert.rejects(p, (e: unknown) => e instanceof AppError && e.code === code, `expected ${code}`)
}

/** one step for whoever is on turn: roll, or play the first legal step */
async function step(s: S, code: string, players: Player[]) {
  for (const u of players) {
    const v = await s.arena.view(u, code)
    if (v.status !== 'playing' || v.seat === -1 || v.state.turn !== v.seat) continue
    if (v.state.phase === 'roll') return s.arena.act(u, code, { type: 'roll' })
    const m = v.legal[0]
    if (!m) return s.arena.act(u, code, { type: 'end' })
    return s.arena.act(u, code, { type: 'move', from: m.from, to: m.to, die: m.die })
  }
  throw new Error('nobody is on turn')
}
async function playOut(s: S, code: string, players: Player[]) {
  for (let i = 0; i < 4000; i++) {
    const v = await s.arena.view(players[0], code)
    if (v.status !== 'playing') return v
    await step(s, code, players)
  }
  throw new Error('game did not end')
}

test('a link opens the same table for everyone: the friend takes the free seat, others only watch', async () => {
  const s = await setup()
  const [a, b, c] = [await s.user('آرش'), await s.user('بهار'), await s.user('کاوه')]
  const made = await s.arena.create(a, { game: 'nard', mode: 'friend' })
  assert.equal(made.status, 'waiting')
  assert.equal(made.seat, 0)
  assert.equal(made.canJoin, false)
  assert.equal(made.players[1], null)
  // the creator opening their own link does not take the second seat
  assert.equal((await s.arena.join(a, made.code)).status, 'waiting')
  const joined = await s.arena.join(b, made.code)
  assert.equal(joined.status, 'playing')
  assert.equal(joined.seat, 1)
  assert.equal(joined.code, made.code)
  assert.equal(joined.players[0]?.name, 'آرش')
  assert.equal(joined.players[1]?.name, 'بهار')
  // opening again, from another browser, is the same seat, not a new table
  const again = await s.arena.join(b, made.code)
  assert.equal(again.seat, 1)
  assert.equal(again.version, joined.version)
  // a third person watches and cannot act
  const watch = await s.arena.join(c, made.code)
  assert.equal(watch.seat, -1)
  assert.equal(watch.canJoin, false)
  assert.deepEqual(watch.legal, [])
  await rejects(s.arena.act(c, made.code, { type: 'roll' }), 'forbidden')
  await rejects(s.arena.view(a, 'nosuchcode'), 'not_found')
  await rejects(s.arena.view(a, '../../etc'), 'not_found')
})

test('a waiting table closes after fifteen quiet minutes, and its link then says so', async () => {
  const s = await setup()
  const [a, b] = [await s.user('a'), await s.user('b')]
  const made = await s.arena.create(a, { game: 'nard', mode: 'friend' })
  s.tick((IDLE_MINUTES - 1) * MIN)
  assert.equal((await s.arena.view(a, made.code)).status, 'waiting')
  s.tick(2 * MIN)
  // the creator was seen a minute ago by the view above, so look again after a full quiet quarter hour
  s.tick(IDLE_MINUTES * MIN)
  const gone = await s.arena.view(b, made.code)
  assert.equal(gone.status, 'closed')
  assert.equal(gone.endReason, 'idle')
  assert.equal(gone.canJoin, false)
  await rejects(s.arena.act(a, made.code, { type: 'roll' }), 'game_closed')
})

test('whoever owes a move and is gone for fifteen minutes forfeits; if both are gone the table just closes', async () => {
  const s = await setup(3)
  const [a, b] = [await s.user('a'), await s.user('b')]
  let t = await s.arena.create(a, { game: 'nard', mode: 'friend' })
  t = await s.arena.join(b, t.code)
  // play two turns each so a forfeit counts
  for (let i = 0; i < 40; i++) { const v = await s.arena.view(a, t.code); if (v.state.turns[0] >= 2 && v.state.turns[1] >= 2) break; await step(s, t.code, [a, b]) }
  const v = await s.arena.view(a, t.code)
  const waiting = v.state.turn === 0 ? b : a
  // the one on turn disappears, the other keeps showing up
  for (let i = 0; i < IDLE_MINUTES + 1; i++) { s.tick(MIN); await s.arena.view(waiting, t.code) }
  const end = await s.arena.view(waiting, t.code)
  assert.equal(end.status, 'over')
  assert.equal(end.endReason, 'timeout')
  assert.equal(end.state.result?.winner, waiting === a ? 0 : 1)
  assert.equal(end.players[waiting === a ? 0 : 1]?.award, 10)
  // both gone
  let t2 = await s.arena.create(a, { game: 'nard', mode: 'friend' })
  t2 = await s.arena.join(b, t2.code)
  s.tick((IDLE_MINUTES + 1) * MIN)
  const closed = await s.arena.view(a, t2.code)
  assert.equal(closed.status, 'closed')
})

test('a game played from both seats ends with points for the winner, a gammon counts double, the loser pays four', async () => {
  const s = await setup(5)
  const [a, b] = [await s.user('a'), await s.user('b')]
  let t = await s.arena.create(a, { game: 'nard', mode: 'friend' })
  t = await s.arena.join(b, t.code)
  const end = await playOut(s, t.code, [a, b])
  assert.equal(end.status, 'over')
  assert.equal(end.endReason, 'bear')
  const w = end.state.result!.winner
  const mult = end.state.result!.mult
  assert.equal(end.players[w]?.award, 10 * mult)
  assert.equal(end.players[w === 0 ? 1 : 0]?.award, -4)
  const board = await s.arena.standings(a, 'nard')
  assert.equal(board.all.length, 1)
  assert.equal(board.all[0].points, 10 * mult)
  assert.equal(board.week[0].points, 10 * mult)
  assert.ok(board.me)
  // nothing more can be played on a finished table
  await rejects(s.arena.act(a, t.code, { type: 'roll' }), 'game_over')
})

test('a game given up early earns nothing; a later one earns a plain win; the same pair earns three wins a day', async () => {
  const s = await setup(7)
  const [a, b] = [await s.user('a'), await s.user('b')]
  let t = await s.arena.create(a, { game: 'nard', mode: 'friend' })
  t = await s.arena.join(b, t.code)
  const early = await s.arena.act(a, t.code, { type: 'resign' })
  assert.equal(early.status, 'over')
  assert.equal(early.players[1]?.award, 0)
  assert.equal((await s.arena.standings(a, 'nard')).all.length, 0)
  // three games each given up after two turns apiece: the first three give the winner ten, the fourth none
  const awards: number[] = []
  const lost: number[] = []
  for (let g = 0; g < 5; g++) {
    let x = await s.arena.create(a, { game: 'nard', mode: 'friend' })
    x = await s.arena.join(b, x.code)
    for (let i = 0; i < 60; i++) { const v = await s.arena.view(a, x.code); if (v.state.turns[0] >= 2 && v.state.turns[1] >= 2) break; await step(s, x.code, [a, b]) }
    // `a` gives up, so `b` is the winner every time
    const res = await s.arena.act(a, x.code, { type: 'resign' })
    awards.push(res.players[1]?.award ?? -99)
    lost.push(res.players[0]?.award ?? -99)
  }
  assert.deepEqual(awards, [10, 10, 10, 0, 0])
  // each loss takes four, and no more than twelve in a day in one game: the fourth and fifth take nothing
  assert.deepEqual(lost, [-4, -4, -4, 0, 0])
})

test('a new computer table keeps its whole opening in the log, from the standard layout, so the page can show it', async () => {
  for (let seed = 1; seed <= 12; seed++) {
    const s = await setup(seed)
    const a = await s.user('a')
    const t = await s.arena.create(a, { game: 'nard', mode: 'bot', level: 1 })
    const ev = t.state.events
    assert.equal(ev[0].n, 1)
    assert.equal(ev[0].kind, 'open')
    assert.ok(openingFresh(t.state))
    // whoever won the throw, the log from event 1 replayed on the standard layout gives the table's board
    let b = startBoard()
    for (const e of ev) if (e.kind === 'move') b = applyStep(b, e.seat, { from: e.from, to: e.to, die: e.die })
    assert.deepEqual(b, t.state.board)
  }
})

test('a computer table: it answers at once, plays legal turns to the end, and pays by strength', async () => {
  const s = await setup(9)
  const a = await s.user('a')
  const t = await s.arena.create(a, { game: 'nard', mode: 'bot', level: 2 })
  assert.equal(t.status, 'playing')
  assert.equal(t.players[1]?.bot, true)
  let v = t
  for (let i = 0; i < 4000 && v.status === 'playing'; i++) {
    if (v.state.turn !== 0) throw new Error('the computer left the turn with it')
    v = v.state.phase === 'roll' ? await s.arena.act(a, t.code, { type: 'roll' })
      : v.legal.length === 0 ? await s.arena.act(a, t.code, { type: 'end' })
        : await s.arena.act(a, t.code, { type: 'move', from: v.legal[0].from, to: v.legal[0].to, die: v.legal[0].die })
  }
  assert.equal(v.status, 'over')
  const won = v.state.result!.winner === 0
  assert.equal(v.players[0]?.award, won ? 4 * v.state.result!.mult : -1)
})

test('a random opponent: the second caller is seated against the first, once, and both are told', async () => {
  const s = await setup()
  const [a, b, c] = [await s.user('a'), await s.user('b'), await s.user('c')]
  assert.deepEqual(await s.arena.queue(a, 'nard'), { code: null })
  assert.equal((await s.arena.queueStatus(a)).waiting, true)
  const m = await s.arena.queue(b, 'nard')
  assert.ok(m.code)
  const told = await s.arena.queueStatus(a)
  assert.equal(told.code, m.code)
  assert.equal((await s.arena.queueStatus(a)).waiting, false)
  const v = await s.arena.view(a, m.code!)
  assert.equal(v.status, 'playing')
  assert.equal(v.mode, 'random')
  assert.ok(v.seat === 0 || v.seat === 1)
  // a stale waiter is not matched: c waits, time passes, d arrives and finds nobody
  await s.arena.queue(c, 'nard')
  s.tick(40_000)
  const d = await s.user('d')
  assert.deepEqual(await s.arena.queue(d, 'nard'), { code: null })
  // leaving the line
  await s.arena.queueLeave(d)
  assert.equal((await s.arena.queueStatus(d)).waiting, false)
})

test('two moves at the same moment: one wins, the other is refused, the table stays sound', async () => {
  const s = await setup(11)
  const [a, b] = [await s.user('a'), await s.user('b')]
  let t = await s.arena.create(a, { game: 'nard', mode: 'friend' })
  t = await s.arena.join(b, t.code)
  const me = t.state.turn === 0 ? a : b
  const m = t.state.turn === (t.seat as number) ? t.legal[0] : (await s.arena.view(me, t.code)).legal[0]
  const go = () => s.arena.act(me, t.code, { type: 'move', from: m.from, to: m.to, die: m.die })
  const r = await Promise.allSettled([go(), go()])
  assert.equal(r.filter((x) => x.status === 'fulfilled').length, 1)
  const bad = r.find((x) => x.status === 'rejected') as PromiseRejectedResult
  assert.ok(bad.reason instanceof AppError && ['illegal_move', 'not_your_turn'].includes(bad.reason.code), String(bad.reason?.code))
})

test('a turn is handed over only when the player ends it; until then a step can be taken back, and only by them', async () => {
  const s = await setup(11)
  const [a, b] = [await s.user('a'), await s.user('b')]
  let t = await s.arena.create(a, { game: 'nard', mode: 'friend' })
  t = await s.arena.join(b, t.code)
  const [me, foe] = t.state.turn === 0 ? [a, b] : [b, a]
  const all = async () => {
    let v = await s.arena.view(me, t.code)
    while (v.legal.length) v = await s.arena.act(me, t.code, { type: 'move', from: v.legal[0].from, to: v.legal[0].to, die: v.legal[0].die })
    return v
  }
  let v = await all()
  assert.equal(v.state.turn, v.seat, 'every die is played and the turn is still theirs')
  assert.equal(v.state.phase, 'move')
  await rejects(s.arena.act(foe, t.code, { type: 'roll' }), 'not_your_turn')
  await rejects(s.arena.act(foe, t.code, { type: 'undo' }), 'not_your_turn')
  await rejects(s.arena.act(foe, t.code, { type: 'end' }), 'not_your_turn')
  v = await s.arena.act(me, t.code, { type: 'undo' })
  assert.ok(v.legal.length > 0, 'the die is back in the hand')
  await rejects(s.arena.act(me, t.code, { type: 'end' }), 'must_play')
  await all()
  v = await s.arena.act(me, t.code, { type: 'end' })
  assert.notEqual(v.state.turn, v.seat)
  const theirs = await s.arena.view(foe, t.code)
  assert.equal(theirs.state.turn, theirs.seat, 'the other player is on turn now')
  assert.equal(theirs.state.phase, 'roll')
  await rejects(s.arena.act(me, t.code, { type: 'undo' }), 'not_your_turn')
})

test('a waiting request returns as soon as the table moves, and not before', async () => {
  const s = await setup(13)
  const [a, b] = [await s.user('a'), await s.user('b')]
  let t = await s.arena.create(a, { game: 'nard', mode: 'friend' })
  const quiet = await s.arena.changed(a, t.code, t.version, 50)
  assert.equal(quiet, false)
  const waiting = s.arena.changed(a, t.code, t.version, 5000)
  setTimeout(() => { void s.arena.join(b, t.code) }, 30)
  assert.equal(await waiting, true)
  t = await s.arena.view(a, t.code)
  assert.equal(t.status, 'playing')
})

test('the Persian week starts on Saturday, Tehran time', () => {
  // Wednesday 2026-12-16 12:00 UTC is in the week that began Saturday 2026-12-12 00:00 Tehran = Dec 11 20:30 UTC
  assert.equal(weekStart(Date.UTC(2026, 11, 16, 12)), Date.UTC(2026, 11, 11, 20, 30))
  assert.equal(weekStart(Date.UTC(2026, 11, 11, 20, 30)), Date.UTC(2026, 11, 11, 20, 30))
  assert.equal(weekStart(Date.UTC(2026, 11, 11, 20, 29)), Date.UTC(2026, 11, 4, 20, 30))
})

test('sweeping closes the quiet tables and keeps the live ones', async () => {
  const s = await setup()
  const [a, b] = [await s.user('a'), await s.user('b')]
  const quiet = await s.arena.create(a, { game: 'nard', mode: 'friend' })
  s.tick(10 * MIN)
  const live = await s.arena.create(b, { game: 'nard', mode: 'friend' })
  s.tick(8 * MIN)
  const r = await s.arena.sweep()
  assert.equal(r.settled, 1)
  assert.equal((await s.arena.view(b, quiet.code)).status, 'closed')
  assert.equal((await s.arena.view(b, live.code)).status, 'waiting')
})

test('too many open tables, and a bad create, are refused', async () => {
  const s = await setup()
  const a = await s.user('a')
  for (let i = 0; i < 6; i++) await s.arena.create(a, { game: 'nard', mode: 'friend' })
  await rejects(s.arena.create(a, { game: 'nard', mode: 'friend' }), 'too_many_games')
  const b = await s.user('b')
  await rejects(s.arena.create(b, { game: 'nard', mode: 'bot', level: 9 }), 'invalid_input')
  await rejects(s.arena.create(b, { game: 'nard', mode: 'duel' }), 'invalid_input')
  await rejects(s.arena.create(b, { game: 'chess', mode: 'friend' }), 'not_found')
})

test('a deleted account takes its results and leaves the table playable for the other', async () => {
  const s = await setup(5)
  const [a, b] = [await s.user('a'), await s.user('b')]
  let t = await s.arena.create(a, { game: 'nard', mode: 'friend' })
  t = await s.arena.join(b, t.code)
  await playOut(s, t.code, [a, b])
  assert.equal((await s.arena.standings(null, 'nard')).all.length, 1)
  await s.db.run('DELETE FROM users WHERE id = ? OR id = ?', [a.id, b.id])
  s.tick(21_000) // the standings are kept for twenty seconds
  assert.equal((await s.arena.standings(null, 'nard')).all.length, 0)
  const v = await s.arena.view(await s.user('c'), t.code)
  assert.equal(v.players[0]?.name, 'بازیکن')
})

test('a flood of lookups is slowed down, and then forgiven', async () => {
  const s = await setup(1, false)
  const a = await s.user('a')
  const t = await s.arena.create(a, { game: 'nard', mode: 'friend' })
  for (let i = 0; i < 90; i++) await s.arena.view(a, t.code)
  await rejects(s.arena.view(a, t.code), 'too_many_requests')
  s.tick(61_000)
  assert.equal((await s.arena.view(a, t.code)).code, t.code)
})
