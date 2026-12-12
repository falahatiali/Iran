/* The daily games on the account: merge, clean, idempotence. Each storage case runs once per storage adapter. */
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { cleanChistanDay, cleanQuizDay, cleanRecord, GAMES, toRecord } from './service'
import { eachDriver, registered, rejects, setup } from '../accounts/testkit'
import { guessable } from '../daily/chistan'
import { isoDate, tehranToday } from '../../lib/daily/calendar'

const [A, B, C] = guessable()
const miss = (g: { id: string; name: string }) => ({ id: g.id, name: g.name, correct: false, sameDynasty: false, direction: 'later', gap: 40 })
const hit = (g: { id: string; name: string }) => ({ id: g.id, name: g.name, correct: true, sameDynasty: true, direction: 'same', gap: 0 })
const half = { guesses: [miss(A)], done: false, won: false }
const won = { guesses: [miss(A), hit(B)], done: true, won: true }

eachDriver((it, driver) => {
  it('games sync: the fuller record of each day is kept and everything held comes back; repeating changes nothing', async () => {
    const t = await setup(driver)
    const { me } = await registered(t)
    const day = isoDate(tehranToday(new Date(t.now())))
    const first = await t.s.syncGames(me, { chistan: { [day]: half }, quiz: { [day]: { choice: 550, correct: false } } })
    assert.deepEqual(first.record, { chistan: { [day]: half }, quiz: { [day]: { choice: 550, correct: false } } })
    // another device finished the same riddle, and answered the quiz differently: the riddle moves on, the first quiz answer stays
    const second = await t.s.syncGames(me, { chistan: { [day]: won }, quiz: { [day]: { choice: 559, correct: true } } })
    assert.deepEqual(second.record, { chistan: { [day]: won }, quiz: { [day]: { choice: 550, correct: false } } })
    // the first device, still holding the unfinished game, cannot undo it
    assert.deepEqual(await t.s.syncGames(me, { chistan: { [day]: half }, quiz: {} }), second)
    assert.deepEqual(await t.s.syncGames(me, second.record), second, 'idempotent')
    assert.deepEqual(await t.s.syncGames(me, { chistan: {}, quiz: {} }), second, 'an empty call just reads')
  })

  it('games sync: only for a signed-in reader, and only with a record', async () => {
    const t = await setup(driver)
    await rejects(t.s.syncGames(null, { chistan: {}, quiz: {} }), 'unauthorized')
    const { me } = await registered(t)
    await rejects(t.s.syncGames(me, 'chistan'), 'invalid_input')
    await rejects(t.s.syncGames(me, []), 'invalid_input')
  })

  it('games sync: two readers never see each other\'s days, and the days go with the account', async () => {
    const t = await setup(driver)
    const a = await registered(t, 'a@example.com')
    const b = await registered(t, 'b@example.com')
    const day = isoDate(tehranToday(new Date(t.now())))
    await t.s.syncGames(a.me, { chistan: { [day]: won }, quiz: {} })
    assert.deepEqual((await t.s.syncGames(b.me, { chistan: {}, quiz: {} })).record, { chistan: {}, quiz: {} })
    await t.storage.users.delete(a.me.id)
    assert.deepEqual(await t.storage.games.list(a.me.id), [])
  })
})

test('cleaning a riddle day: unknown rulers and repeats are dropped, names come from the site, the result from the guesses', () => {
  const c = cleanChistanDay({ guesses: [{ ...miss(A), name: '<b>x</b>' }, miss(A), { id: 'no-such-ruler', correct: true }, { id: C.id, correct: false, direction: 'sideways', gap: -3 }], done: true, won: true })
  assert.deepEqual(c, { guesses: [{ ...miss(A), name: A.name }, { id: C.id, name: C.name, correct: false, sameDynasty: false, direction: 'same' }], done: false, won: false })
  assert.equal(cleanChistanDay({ guesses: [] }), null)
  assert.equal(cleanChistanDay({ guesses: 'x' }), null)
  assert.equal(cleanChistanDay(null), null)
})

test('cleaning a riddle day: nothing follows the right name, and six guesses end the game', () => {
  const all = guessable().slice(0, 8)
  assert.deepEqual(cleanChistanDay({ guesses: [hit(A), miss(B)] }), { guesses: [hit(A)], done: true, won: true })
  const six = cleanChistanDay({ guesses: all.map(miss) })!
  assert.deepEqual([six.guesses.length, six.done, six.won], [6, true, false])
})

test('cleaning a quiz day: a whole-number year and a yes or no', () => {
  assert.deepEqual(cleanQuizDay({ choice: -550, correct: true, extra: 1 }), { choice: -550, correct: true })
  for (const bad of [null, {}, { choice: '550', correct: true }, { choice: 1.5, correct: true }, { choice: 99999, correct: true }, { choice: 1, correct: 'yes' }]) assert.equal(cleanQuizDay(bad), null)
})

test('cleaning a record: only days that could have been played, at most a batch of each game', () => {
  const now = Date.UTC(2026, 11, 10, 12)
  const rows = cleanRecord({
    chistan: { '2026-12-10': won, '2026-12-03': won, '2026-12-11': won, '2026-02-30': won, nonsense: won, '2026-12-09': { guesses: [] } },
    quiz: { '2026-12-01': { choice: 1, correct: true }, '2026-11-30': { choice: 1, correct: true }, '2026-12-12': { choice: 1, correct: true } },
  }, now)
  assert.deepEqual(rows.map((r) => `${r.game} ${r.day} ${r.progress} ${r.done}`), ['chistan 2026-12-10 2 true', 'quiz 2026-12-01 1 true'])
  assert.ok(rows.every((r) => r.updatedAt === now))
  const many = Object.fromEntries(Array.from({ length: GAMES.batch + 50 }, (_, i) => [`x${i}`, won]))
  assert.equal(cleanRecord({ chistan: many }, now).length, 0)
  assert.throws(() => cleanRecord(null, now))
})

test('rows that no longer parse are left out when read back', () => {
  const rec = toRecord([
    { game: 'chistan', day: '2026-12-10', progress: 2, done: true, data: JSON.stringify(won), updatedAt: 1 },
    { game: 'chistan', day: '2026-12-09', progress: 1, done: false, data: '{broken', updatedAt: 1 },
    { game: 'quiz', day: '2026-12-10', progress: 1, done: true, data: '{"choice":5,"correct":false}', updatedAt: 1 },
    { game: 'other', day: '2026-12-10', progress: 1, done: true, data: '{}', updatedAt: 1 },
  ])
  assert.deepEqual(rec, { chistan: { '2026-12-10': won }, quiz: { '2026-12-10': { choice: 5, correct: false } } })
})
