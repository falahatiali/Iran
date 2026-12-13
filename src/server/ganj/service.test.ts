/* «گنج‌نامه»: the rules of the road, once per storage adapter. */
import assert from 'node:assert/strict'
import { GEAR, HINTS_PER_KHAN, KHANS, SIG, STAGE_COUNT, TITLES, effectiveLevel } from '../../lib/ganj/types'
import { eachDriver, registered, rejects, setup, type T } from '../accounts/testkit'
import { GANJ, GANJ_SECRET, decoyFor, paceMs, pointsOf, puzzleFor, suspicionOf } from './service'
import { STAGE_DEFS } from './stages'

/** what only the server can work out: the answer of the stop a traveller stands on */
async function answerOf(t: T, userId: number): Promise<string> {
  const secret = await t.storage.secrets.getOrCreate(GANJ_SECRET, 'never-used')
  const player = (await t.storage.ganj.getPlayer(userId))!
  const row = (await t.storage.ganj.listStages(userId)).find((r) => r.stage === player.stage)!
  const level = (await t.storage.ganj.listSettings()).find((x) => x.stage === player.stage)?.level ?? STAGE_DEFS[player.stage - 1].level
  return puzzleFor(secret, userId, row.stage, row.variant, effectiveLevel(level, player.mode)).answer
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
    assert.deepEqual(await t.s.ganjPublic(), { travellers: 1, sealed: 0, found: 0, foundHard: 0 })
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

  it('ganj: the whole road: seven khans of seven stops, a seal for each, six seals for the last door, and the hall counts it', async () => {
    const t = await setup(driver)
    const { me } = await registered(t)
    await t.s.ganjStart(me)
    for (let stage = 1; stage <= STAGE_COUNT; stage++) {
      t.tick(10 * MINUTE)
      const khan = Math.ceil(stage / 7), pos = ((stage - 1) % 7) + 1
      const before = (await t.s.ganjState(me)).state
      assert.deepEqual([before.khan, before.pos, before.road.length], [khan, pos, pos], `stop ${stage}`)
      assert.equal(before.puzzle?.kind, STAGE_DEFS[stage - 1].kind)
      assert.equal(before.gear.length, Math.min(pos - 1, 6), 'the digits of a khan are cut one stop at a time')
      assert.equal(before.seals.length, khan - 1)
      const r = await t.s.ganjAnswer(me, { answer: await answerOf(t, me.id) })
      assert.equal(r.result, 'right', `stop ${stage}`)
      assert.equal(r.state.stage, stage + 1)
      assert.equal(r.state.tale, STAGE_DEFS[stage - 1].tale)
      assert.equal(r.state.prize?.kind, stage === STAGE_COUNT ? 'treasure' : pos === 7 ? 'seal' : 'tool')
      if (pos < 7) assert.equal(r.state.prize?.id, GEAR[pos - 1].id)
      if (stage === 7) assert.deepEqual(await t.s.ganjPublic(), { travellers: 1, sealed: 1, found: 0, foundHard: 0 })
    }
    const end = (await t.s.ganjState(me)).state
    assert.equal(end.finished, true)
    assert.equal(end.puzzle, null)
    assert.equal(end.khan, KHANS.length)
    assert.deepEqual(end.gear.map((g) => g.id), GEAR.map((g) => g.id))
    assert.equal(end.seals.length, 6)
    assert.ok(end.seals.every((g) => g.digit >= 1 && g.digit <= 9))
    assert.equal((await t.s.ganjAnswer(me, { answer: 'x' })).result, 'done')
    assert.deepEqual(await t.s.ganjPublic(), { travellers: 1, sealed: 1, found: 1, foundHard: 0 })
    const p = (await t.storage.ganj.getPlayer(me.id))!
    assert.equal(p.flagged, false, 'ten minutes a stop is a person')
    assert.deepEqual([p.suspicion, p.warned, p.penalty], [0, false, 0])
    // ten points a level for a stop solved at the first try with no lamp; the finder gets a number and the last title
    const sum = STAGE_DEFS.reduce((n, d) => n + 10 * d.level, 0)
    assert.deepEqual([end.score, end.title, end.finderNo, end.caution], [sum, TITLES[7], 1, 0])
    assert.deepEqual((await t.s.ganjHall()).hall.map((h) => [h.khan, h.score, h.mode, h.title, h.finderNo]), [[7, sum, 1, TITLES[7], 1]])
    assert.ok(p.finishedAt)
  })

  it('ganj: each khan has its own three lamps and its own digits on the tools', async () => {
    const t = await setup(driver)
    const { me } = await registered(t)
    await t.s.ganjStart(me)
    await t.s.ganjHint(me); await t.s.ganjHint(me)
    const first: number[] = []
    for (let stage = 1; stage <= 8; stage++) {
      t.tick(10 * MINUTE)
      if (stage === 7) { first.push(...(await t.s.ganjState(me)).state.gear.map((g) => g.digit)); assert.equal((await t.s.ganjHint(me)).state.hintsLeft, 0) }
      await t.s.ganjAnswer(me, { answer: await answerOf(t, me.id) })
    }
    const s = (await t.s.ganjState(me)).state
    assert.deepEqual([s.khan, s.pos, s.hintsLeft], [2, 2, HINTS_PER_KHAN])
    assert.equal(s.gear[0].id, 'lantern')
    assert.equal(first.length, 6)
    assert.equal((await t.s.ganjHint(me)).state.hints.length, 1)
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
    await rejects(t.s.adminGanjStage(admin, { stage: STAGE_COUNT + 1, level: 1 }), 'invalid_input')
    await rejects(t.s.adminGanjStage(admin, { stage: 1, level: 6 }), 'invalid_input')
    for (const d of STAGE_DEFS) {
      const preview = (await t.s.adminGanjPreview(admin, { stage: d.id, level: d.level })).preview
      assert.equal(preview.view.kind, d.kind)
      assert.ok(preview.solution)
    }
    const last = (await t.s.adminGanjPreview(admin, { stage: STAGE_COUNT, level: 5 })).preview.view
    assert.ok(last.kind === 'seal' && last.word === 'مُهر' && last.items.length === 6 && last.items[0].name === 'مُهر دامنه')
    // keep out of the hall, then start over
    await t.s.adminGanjPlayer(admin, { userId: me.id, action: 'exclude' })
    assert.equal((await t.s.adminGanjPlayers(admin, {})).players[0].excluded, true)
    await t.s.adminGanjPlayer(admin, { userId: me.id, action: 'reset' })
    assert.equal((await t.s.ganjState(me)).state.started, false)
    await rejects(t.s.adminGanjPlayer(admin, { userId: 99999, action: 'reset' }), 'not_found')
    await rejects(t.s.adminGanjPlayer(admin, { userId: admin.id, action: 'reset' }), 'not_found')
  })

  it('ganj: the traveller picks an easy, middle or hard road, can make it easier on the way and never harder', async () => {
    const t = await setup(driver)
    const a = await registered(t), b = await registered(t, 'second@example.com'), c = await registered(t, 'third@example.com')
    await rejects(t.s.ganjStart(a.me, { mode: 3 }), 'invalid_input')
    const easy = (await t.s.ganjStart(a.me, { mode: 0 })).state, mid = (await t.s.ganjStart(b.me)).state, hard = (await t.s.ganjStart(c.me, { mode: 2 })).state
    assert.deepEqual([easy.mode, easy.level, mid.mode, mid.level, hard.mode, hard.level], [0, 1, 1, 1, 2, 2])
    // the answer is judged at the level of the road, and a harder stop is worth more
    t.tick(10 * MINUTE)
    assert.equal((await t.s.ganjAnswer(c.me, { answer: await answerOf(t, c.me.id) })).state.score, 20)
    assert.equal((await t.s.ganjAnswer(b.me, { answer: await answerOf(t, b.me.id) })).state.score, 10)
    await rejects(t.s.ganjMode(b.me, { mode: 2 }), 'invalid_input')
    const eased = (await t.s.ganjMode(c.me, { mode: 1 })).state
    assert.deepEqual([eased.mode, eased.level, eased.score], [1, STAGE_DEFS[1].level, 20])
    t.tick(10 * MINUTE)
    assert.equal((await t.s.ganjAnswer(c.me, { answer: await answerOf(t, c.me.id) })).result, 'right')
    await rejects(t.s.ganjMode(null, { mode: 0 }), 'unauthorized')
  })

  it('ganj: points fall with wrong answers and lamps', async () => {
    assert.deepEqual([pointsOf(1, 0, 0), pointsOf(3, 2, 1), pointsOf(1, 9, 2), pointsOf(5, 0, 0)], [10, 23, 2, 50])
    const t = await setup(driver)
    const { me } = await registered(t)
    await t.s.ganjStart(me)
    await t.s.ganjHint(me)
    await t.s.ganjAnswer(me, { answer: 'غلط' })
    t.tick(10 * MINUTE)
    assert.equal((await t.s.ganjAnswer(me, { answer: await answerOf(t, me.id) })).state.score, 10 - 2 - 3)
  })

  it('ganj: fair play: one mark alone is nothing, a pattern is warned once, and only after the warning are points taken', async () => {
    const base = { ms: 10 * MINUTE, minMs: 20_000, kind: 'cipher' as const, level: 2, firstTry: true, sig: 0 }
    assert.deepEqual([suspicionOf(base), suspicionOf({ ...base, sig: SIG.away }), suspicionOf({ ...base, sig: SIG.copied | SIG.away }), suspicionOf({ ...base, ms: 5_000 }), suspicionOf({ ...base, ms: 40_000 }), suspicionOf({ ...base, sig: 7 })], [0, 1, 4, 3, 2, 6])
    // right at the first try within a quick person's time is nothing by itself; after leaving the tab it counts
    assert.equal(paceMs('cipher', 2), 240_000)
    assert.deepEqual([suspicionOf({ ...base, ms: 200_000 }), suspicionOf({ ...base, ms: 200_000, sig: SIG.away }), suspicionOf({ ...base, ms: 200_000, sig: SIG.away, firstTry: false })], [0, 2, 1])
    const t = await setup(driver)
    const honest = await registered(t), other = await registered(t, 'second@example.com'), admin = await registered(t, 'admin@example.com')
    await t.s.ganjStart(honest.me)
    await t.s.ganjStart(other.me)
    const solve = async (who: typeof honest, sig: unknown) => { t.tick(10 * MINUTE); return t.s.ganjAnswer(who.me, { answer: await answerOf(t, who.me.id), sig }) }
    // leaving the tab (a calculator, a phone call) on every stop is what people do: never a warning
    for (let i = 0; i < 10; i++) assert.equal((await solve(honest, SIG.away)).notice, undefined)
    assert.deepEqual((await t.storage.ganj.getPlayer(honest.me.id))!.suspicion, 0)
    // copying the puzzle and leaving, stop after stop: the third time a warning, with the points still given
    const cheat = SIG.copied | SIG.away
    assert.equal((await solve(other, cheat)).notice, undefined)
    assert.equal((await solve(other, cheat)).notice, undefined)
    const warned = await solve(other, cheat)
    assert.deepEqual([warned.notice, warned.state.caution, warned.state.score], ['warn', 1, 30])
    // after the warning the same again earns nothing and costs ten
    const fined = await solve(other, cheat)
    assert.deepEqual([fined.notice, fined.state.caution, fined.state.score], ['deduct', 2, 20])
    // a clean solve after that is paid as always, and what the page sends is cut down to the three marks
    const clean = await solve(other, 'x')
    assert.deepEqual([clean.notice, clean.state.score], [undefined, 20 + 10 * STAGE_DEFS[4].level])
    await solve(other, 1023)
    const log = (await t.s.adminGanjAttempts(admin.me)).attempts.filter((x) => x.userId === other.me.id)
    assert.deepEqual(log.map((x) => x.sig).reverse(), [3, 3, 3, 3, 0, 7])
    // the admin sees it all and can wipe it
    const seen = (await t.s.adminGanjPlayers(admin.me, {})).players.find((p) => p.userId === other.me.id)!
    assert.deepEqual([seen.warned, seen.penalty > 0, seen.suspicion > 0], [true, true, true])
    await t.s.adminGanjPlayer(admin.me, { userId: other.me.id, action: 'forgive' })
    const after = (await t.storage.ganj.getPlayer(other.me.id))!
    assert.deepEqual([after.suspicion, after.warned, after.penalty], [0, false, 0])
    assert.equal((await t.s.ganjState(other.me)).state.caution, 0)
    // the hall: most points first, nobody shown before the first solved stop
    const hall = (await t.s.ganjHall()).hall
    assert.equal(hall.length, 2)
    assert.ok(hall[0].score >= hall[1].score)
    assert.ok(hall.every((h) => h.finderNo === null && !('email' in h) && !('userId' in h)))
  })

  it('ganj: the text that goes to the clipboard is another puzzle, and its answer gives the traveller away', async () => {
    const t = await setup(driver)
    const { me } = await registered(t), admin = (await registered(t, 'admin@example.com')).me
    const first = (await t.s.ganjStart(me)).state
    assert.ok(first.decoy && first.puzzle)
    assert.equal(first.decoy.kind, first.puzzle.kind)
    assert.notDeepEqual(first.decoy, first.puzzle)
    const secret = await t.storage.secrets.getOrCreate(GANJ_SECRET, 'never-used')
    const decoy = decoyFor(secret, me.id, 1, 0, 1)!
    assert.deepEqual(decoy.view, first.decoy)
    assert.notEqual(decoy.answer, await answerOf(t, me.id))
    // the first time: a wrong answer like any other, and a warning
    t.tick(10 * MINUTE)
    const one = await t.s.ganjAnswer(me, { answer: decoy.answer, sig: SIG.copied | SIG.away })
    assert.deepEqual([one.result, one.notice, one.trap, one.state.caution, one.state.score], ['wrong', 'warn', true, 1, 0])
    assert.ok(one.state.lockedUntil)
    // the second time it costs points
    t.tick(2 * MINUTE)
    const two = await t.s.ganjAnswer(me, { answer: decoy.answer })
    assert.deepEqual([two.result, two.notice, two.trap, two.state.caution], ['wrong', 'deduct', true, 2])
    const p = (await t.storage.ganj.getPlayer(me.id))!
    assert.deepEqual([p.warned, p.penalty, p.suspicion], [true, GANJ.fine, 2 * GANJ.trap])
    assert.deepEqual((await t.s.adminGanjAttempts(admin)).attempts.map((a) => [a.ok, a.sig]), [[false, SIG.decoy], [false, SIG.decoy | SIG.copied | SIG.away]])
    // an ordinary wrong answer is only wrong, and the right answer is still right
    t.tick(10 * MINUTE)
    const three = await t.s.ganjAnswer(me, { answer: 'این پاسخ درست نیست' })
    assert.deepEqual([three.result, three.notice, three.trap], ['wrong', undefined, undefined])
    t.tick(40 * MINUTE)
    assert.equal((await t.s.ganjAnswer(me, { answer: await answerOf(t, me.id) })).result, 'right')
    // every stop of the road has a decoy with another answer, but for the pouring puzzle
    for (const d of STAGE_DEFS) {
      const real = puzzleFor(secret, me.id, d.id, 0, d.level), fake = decoyFor(secret, me.id, d.id, 0, d.level)
      if (d.kind === 'skins') { assert.equal(fake, null); continue }
      assert.ok(fake && !real.judge(fake.answer) && !fake.judge(real.answer), `stop ${d.id}`)
    }
  })

  it('ganj: a pattern that goes on after the warning costs points even when each solve alone is light', async () => {
    const t = await setup(driver)
    const { me } = await registered(t)
    await t.s.ganjStart(me, { mode: 2 })
    // the hard road: every stop is level 2 or more. Right at the first try, fifty seconds after opening, after leaving the tab
    const solve = async () => { t.tick(50_000); return t.s.ganjAnswer(me, { answer: await answerOf(t, me.id), sig: SIG.away }) }
    const notices: (string | undefined)[] = []
    for (let i = 0; i < 12; i++) notices.push((await solve()).notice)
    assert.equal(notices.indexOf('warn'), 5, 'each such solve is marked 3 and two are forgotten: the sixth brings the warning')
    assert.ok(notices.slice(6).every((n) => n === 'deduct'))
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
    assert.deepEqual(await t.s.ganjPublic(), { travellers: 0, sealed: 0, found: 0, foundHard: 0 })
  })
})
