/* «گنج‌نامه»: the rules of the road, once per storage adapter. */
import assert from 'node:assert/strict'
import { GEAR, HINTS_PER_KHAN } from '../../lib/ganj/types'
import { eachDriver, registered, rejects, setup, type T } from '../accounts/testkit'
import { makePuzzle } from './puzzles'
import { seeded } from './rng'
import { GANJ, GANJ_SECRET, gearLabel, puzzleLabel } from './service'
import { STAGE_DEFS } from './stages'

/** what only the server can work out: the answer of the stage a traveller stands on */
async function answerOf(t: T, userId: number): Promise<string> {
  const secret = await t.storage.secrets.getOrCreate(GANJ_SECRET, 'never-used')
  const player = (await t.storage.ganj.getPlayer(userId))!
  const row = (await t.storage.ganj.listStages(userId)).find((r) => r.stage === player.stage)!
  const level = (await t.storage.ganj.listSettings()).find((x) => x.stage === player.stage)?.level ?? STAGE_DEFS[player.stage - 1].level
  const g = seeded(secret, gearLabel(userId))
  return makePuzzle(STAGE_DEFS[player.stage - 1].kind, seeded(secret, puzzleLabel(userId, row.stage, row.variant, level)), level, GEAR.map(() => g.between(1, 9))).answer
}
const MINUTE = 60_000

eachDriver((it, driver) => {
  it('ganj: only a signed-in traveller has a road; taking the pack twice changes nothing', async () => {
    const t = await setup(driver)
    await rejects(t.s.ganjState(null), 'unauthorized')
    await rejects(t.s.ganjStart(null), 'unauthorized')
    await rejects(t.s.ganjAnswer(null, { answer: 'x' }), 'unauthorized')
    const { me } = await registered(t)
    assert.equal((await t.s.ganjState(me)).state.started, false)
    await rejects(t.s.ganjAnswer(me, { answer: 'x' }), 'not_found')
    const a = (await t.s.ganjStart(me)).state
    assert.equal(a.stage, 1)
    assert.equal(a.puzzle?.kind, 'cipher')
    assert.deepEqual(a.road, [{ id: 1, place: 'درِ خانه', title: 'نامهٔ پدربزرگ', solved: false }])
    assert.deepEqual(a.gear, [])
    t.tick(5000)
    const b = (await t.s.ganjStart(me)).state
    assert.deepEqual(b.puzzle, a.puzzle)
    assert.deepEqual(await t.s.ganjPublic(), { travellers: 1, sealed: 0 })
  })

  it('ganj: what the browser gets never holds the answer, and two travellers get two puzzles', async () => {
    const t = await setup(driver)
    const a = await registered(t), b = await registered(t, 'second@example.com')
    const sa = (await t.s.ganjStart(a.me)).state, sb = (await t.s.ganjStart(b.me)).state
    assert.notDeepEqual(sa.puzzle, sb.puzzle)
    const answer = await answerOf(t, a.me.id)
    assert.ok(!JSON.stringify(sa).includes(answer))
    assert.equal((await t.s.ganjAnswer(b.me, { answer })).result, 'wrong', "another traveller's answer opens nothing")
  })

  it('ganj: a wrong answer costs 1, 5 and 30 minutes, then six hours and a fresh copy; a locked answer is not even read', async () => {
    const t = await setup(driver)
    const { me } = await registered(t)
    const first = (await t.s.ganjStart(me)).state.puzzle
    for (const [i, cool] of GANJ.cool.entries()) {
      const r = await t.s.ganjAnswer(me, { answer: 'نه این' })
      assert.equal(r.result, 'wrong')
      assert.equal(r.state.lockedUntil, t.now() + cool, `wrong answer ${i + 1}`)
      // even the right answer is refused while the lock holds
      assert.equal((await t.s.ganjAnswer(me, { answer: await answerOf(t, me.id) })).result, 'locked')
      t.tick(cool + 1000)
    }
    const s = (await t.s.ganjState(me)).state
    assert.equal(s.lockedUntil, null)
    assert.equal(s.wrong, 4)
    assert.notDeepEqual(s.puzzle, first, 'the long lock brings another copy')
    assert.equal((await t.s.ganjAnswer(me, { answer: await answerOf(t, me.id) })).result, 'right')
    await rejects(t.s.ganjAnswer(me, { answer: '' }), 'invalid_input')
    await rejects(t.s.ganjAnswer(me, { answer: 'x'.repeat(401) }), 'invalid_input')
  })

  it('ganj: the whole khan: seven stops, six tools with their digits, the seal, and the hall counts it', async () => {
    const t = await setup(driver)
    const { me } = await registered(t)
    await t.s.ganjStart(me)
    for (let stage = 1; stage <= 7; stage++) {
      t.tick(10 * MINUTE)
      const r = await t.s.ganjAnswer(me, { answer: await answerOf(t, me.id) })
      assert.equal(r.result, 'right', `stage ${stage}`)
      assert.equal(r.state.stage, stage + 1)
      assert.equal(r.state.tale, STAGE_DEFS[stage - 1].tale)
      assert.equal(r.state.gear.length, Math.min(stage, 6))
    }
    const end = (await t.s.ganjState(me)).state
    assert.equal(end.puzzle, null)
    assert.deepEqual(end.gear.map((g) => g.id), GEAR.map((g) => g.id))
    assert.ok(end.gear.every((g) => g.digit >= 1 && g.digit <= 9))
    assert.equal(end.road.length, 7)
    assert.equal((await t.s.ganjAnswer(me, { answer: 'x' })).result, 'done')
    assert.deepEqual(await t.s.ganjPublic(), { travellers: 1, sealed: 1 })
    const p = (await t.storage.ganj.getPlayer(me.id))!
    assert.equal(p.flagged, false, 'ten minutes a stage is a person')
    assert.ok(p.finishedAt)
  })

  it('ganj: a solve faster than a person can read is flagged; three lamps a khan, two a stage', async () => {
    const t = await setup(driver)
    const { me } = await registered(t)
    await t.s.ganjStart(me)
    assert.deepEqual((await t.s.ganjState(me)).state.hints, [])
    const one = (await t.s.ganjHint(me)).state, two = (await t.s.ganjHint(me)).state, still = (await t.s.ganjHint(me)).state
    assert.equal(one.hints.length, 1)
    assert.equal(two.hints.length, 2)
    assert.equal(still.hints.length, 2, 'a stage has two hints')
    assert.equal(still.hintsLeft, HINTS_PER_KHAN - 2)
    await t.s.ganjAnswer(me, { answer: await answerOf(t, me.id) })
    assert.equal((await t.storage.ganj.getPlayer(me.id))!.flagged, true, 'solved within a second of opening')
    assert.equal((await t.s.ganjHint(me)).state.hintsLeft, 0)
    assert.equal((await t.s.ganjHint(me)).state.hints.length, 1, 'the lamps of the khan are spent')
  })

  it('ganj: the admin side does not exist for anyone but the admin', async () => {
    const t = await setup(driver)
    const { me } = await registered(t)
    for (const call of [
      () => t.s.adminGanjOverview(null), () => t.s.adminGanjOverview(me), () => t.s.adminGanjPlayers(me, {}), () => t.s.adminGanjAttempts(me),
      () => t.s.adminGanjStage(me, { stage: 1, level: 1, closed: true }), () => t.s.adminGanjPlayer(me, { userId: me.id, action: 'reset' }), () => t.s.adminGanjPreview(me, { stage: 1, level: 1 }),
    ]) await rejects(call(), 'not_found')
    assert.deepEqual(await t.storage.ganj.listSettings(), [])
  })

  it('ganj: the admin sees the road, closes a stage, changes its level, lifts a lock, and starts a traveller over', async () => {
    const t = await setup(driver)
    const { me } = await registered(t)
    const admin = (await registered(t, 'admin@example.com')).me
    assert.equal(admin.isAdmin, true)
    await t.s.ganjStart(me)
    await t.s.ganjAnswer(me, { answer: 'غلط' })
    t.tick(2 * MINUTE)
    await t.s.ganjAnswer(me, { answer: await answerOf(t, me.id) })
    await t.s.ganjAnswer(me, { answer: 'غلط' })
    const o = (await t.s.adminGanjOverview(admin)).overview
    assert.equal(o.players, 1)
    assert.equal(o.okToday, 1)
    assert.equal(o.wrongToday, 2)
    assert.deepEqual(o.stages.map((s) => [s.opened, s.solved, s.wrong]).slice(0, 3), [[1, 1, 1], [1, 0, 1], [0, 0, 0]])
    const list = await t.s.adminGanjPlayers(admin, { search: 'READER@' })
    assert.equal(list.total, 1)
    assert.equal(list.players[0].stage, 2)
    assert.ok(list.players[0].lockedUntil)
    assert.equal((await t.s.adminGanjPlayers(admin, { search: 'nobody' })).total, 0)
    assert.deepEqual((await t.s.adminGanjAttempts(admin)).attempts.map((a) => a.ok), [false, true, false])
    // lift the lock
    await t.s.adminGanjPlayer(admin, { userId: me.id, action: 'unlock' })
    assert.equal((await t.s.ganjState(me)).state.lockedUntil, null)
    // close the stage: no puzzle goes out, no answer is read
    await t.s.adminGanjStage(admin, { stage: 2, level: 3, closed: true })
    const closed = (await t.s.ganjState(me)).state
    assert.equal(closed.closed, true)
    assert.equal(closed.puzzle, null)
    assert.equal((await t.s.ganjAnswer(me, { answer: 'x' })).result, 'closed')
    // another level is another puzzle
    await t.s.adminGanjStage(admin, { stage: 2, level: 3, closed: false })
    const three = (await t.s.ganjState(me)).state.puzzle
    await t.s.adminGanjStage(admin, { stage: 2, level: 5, closed: false })
    const five = (await t.s.ganjState(me)).state.puzzle
    assert.ok(three?.kind === 'lock' && five?.kind === 'lock' && three.digits === 4 && five.digits === 5)
    await rejects(t.s.adminGanjStage(admin, { stage: 9, level: 1 }), 'invalid_input')
    await rejects(t.s.adminGanjStage(admin, { stage: 1, level: 6 }), 'invalid_input')
    const preview = (await t.s.adminGanjPreview(admin, { stage: 6, level: 3 })).preview
    assert.equal(preview.view.kind, 'bridge')
    assert.ok(preview.solution)
    // keep out of the hall, then start over
    await t.s.adminGanjPlayer(admin, { userId: me.id, action: 'exclude' })
    assert.equal((await t.s.adminGanjPlayers(admin, {})).players[0].excluded, true)
    await t.s.adminGanjPlayer(admin, { userId: me.id, action: 'reset' })
    assert.equal((await t.s.ganjState(me)).state.started, false)
    await rejects(t.s.adminGanjPlayer(admin, { userId: 99999, action: 'reset' }), 'not_found')
    await rejects(t.s.adminGanjPlayer(admin, { userId: admin.id, action: 'reset' }), 'not_found')
  })

  it('ganj: the road goes with the account', async () => {
    const t = await setup(driver)
    const { me } = await registered(t)
    await t.s.ganjStart(me)
    await t.s.ganjAnswer(me, { answer: 'غلط' })
    await t.storage.users.delete(me.id)
    assert.equal(await t.storage.ganj.getPlayer(me.id), null)
    assert.deepEqual(await t.storage.ganj.listStages(me.id), [])
    assert.deepEqual(await t.storage.ganj.recentAttempts(10), [])
    assert.deepEqual(await t.s.ganjPublic(), { travellers: 0, sealed: 0 })
  })
})
