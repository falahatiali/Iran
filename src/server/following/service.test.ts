/* Followed entries in the account. Each case runs once per storage adapter. */
import assert from 'node:assert/strict'
import { test as plain } from 'node:test'
import { eachDriver, registered, rejects, setup } from '../accounts/testkit'
import { FOLLOW_MAX } from '../../lib/following/keys'
import { followingService } from './service'
import { libraryService } from '../accounts/library'
import { socialService } from '../accounts/social'

eachDriver((test, driver) => {
  test('signed out: nothing is kept in an account', async () => {
    const t = await setup(driver)
    await rejects(t.s.setEntryFollow(null, 'king:reza-shah', true), 'unauthorized')
    await rejects(t.s.syncEntryFollows(null, ['king:reza-shah']), 'unauthorized')
  })

  test('follow, unfollow; an unknown entry is refused', async () => {
    const t = await setup(driver)
    const { me } = await registered(t)
    assert.deepEqual(await t.s.setEntryFollow(me, 'king:reza-shah', true), { keys: ['king:reza-shah'] })
    t.tick(1000)
    assert.deepEqual(await t.s.setEntryFollow(me, 'event:mashruteh', true), { keys: ['event:mashruteh', 'king:reza-shah'] })
    assert.deepEqual(await t.s.setEntryFollow(me, 'king:reza-shah', true), { keys: ['event:mashruteh', 'king:reza-shah'] }, 'twice is once')
    assert.deepEqual(await t.s.setEntryFollow(me, 'king:reza-shah', false), { keys: ['event:mashruteh'] })
    await rejects(t.s.setEntryFollow(me, 'king:nobody', true), 'not_found')
    await rejects(t.s.setEntryFollow(me, 'favorite:x', true), 'not_found')
  })

  test('sign-in merge: the union of the browser and the account, idempotent; junk dropped', async () => {
    const t = await setup(driver)
    const { me } = await registered(t)
    await t.s.setEntryFollow(me, 'dynasty:qajars', true)
    t.tick(1000)
    const r = await t.s.syncEntryFollows(me, ['king:reza-shah', 'event:28-mordad', 'king:nobody', 'dynasty:qajars', 7])
    assert.deepEqual(r.keys, ['king:reza-shah', 'event:28-mordad', 'dynasty:qajars'], 'the browser’s newest stays newest')
    assert.deepEqual((await t.s.syncEntryFollows(me, ['king:reza-shah'])).keys, r.keys)
    assert.deepEqual((await t.s.syncEntryFollows(me, [])).keys, r.keys, 'an empty browser list only reads')
    await rejects(t.s.syncEntryFollows(me, 'king:reza-shah'), 'invalid_input')
  })

  test('followed entries are not hearted figures, and hearts are not followed entries', async () => {
    const t = await setup(driver)
    const { me } = await registered(t)
    await t.s.setFavorite(me, 'cyrus-ii', true)
    await t.s.setEntryFollow(me, 'king:darius-i', true)
    assert.deepEqual((await t.s.favorites(me)).figures.map((f) => f.slug), ['cyrus-ii'])
    assert.deepEqual((await t.s.syncEntryFollows(me, [])).keys, ['king:darius-i'])
  })

  test('the list stops at its cap', async () => {
    const t = await setup(driver)
    const { me } = await registered(t)
    const { allFigures } = await import('../accounts/catalog')
    const keys = allFigures().slice(0, FOLLOW_MAX + 5).map((f) => `king:${f.slug}`)
    assert.equal((await t.s.syncEntryFollows(me, keys)).keys.length, FOLLOW_MAX)
    await rejects(t.s.setEntryFollow(me, keys.at(-1), true), 'invalid_input')
  })
})

plain('the following service adds methods of its own: none replaces a library or social method', () => {
  const ctx = {} as Parameters<typeof libraryService>[0]
  const mine = Object.keys(followingService(ctx))
  const others = new Set([...Object.keys(libraryService(ctx)), ...Object.keys(socialService(ctx))])
  assert.deepEqual(mine.filter((k) => others.has(k)), [])
})
