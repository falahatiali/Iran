/* Public profiles, follows and the feed. Each case runs once per storage adapter. */
import assert from 'node:assert/strict'
import { eachDriver, registered, rejects, setup } from './testkit'

eachDriver((test, driver) => {
test('profile: public page without the email; private profiles show only a name; follow and feed', async () => {
  const t = await setup(driver)
  const { me } = await registered(t)
  await registered(t, 'fan@example.com', 'fan-long-password', 'Fan Reader')
  const admin = await registered(t, 'admin@example.com', 'admin-long-pass')
  await t.s.updateProfile(me, { username: 'arash_1', bio: 'دوستدار تاریخ', avatar: 'turquoise', displayName: 'آرش' })
  await t.s.setFavorite(me, 'cyrus-ii', true)
  const c = await t.s.createComment(me, { path: '/king/cyrus-ii', body: 'درود بر کوروش' }, t.req)
  await t.s.moderate(admin.me, c.id, 'approve')
  const p = (await t.s.profile(null, 'arash_1')).profile
  assert.equal(p.displayName, 'آرش'); assert.equal(p.stats.comments, 1); assert.equal(p.favorites[0].slug, 'cyrus-ii')
  assert.ok(p.badges.some((b) => b.id === 'voice'))
  assert.ok(!JSON.stringify(p).includes('reader@example.com'), 'never the email')
  const meNow = (await t.s.sessionUser((await t.s.loginPassword('fan@example.com', 'fan-long-password', t.req)).token))!
  assert.deepEqual(await t.s.setFollow(meNow, 'arash_1', true), { on: true, followers: 1 })
  assert.equal((await t.s.profile(meNow, 'arash_1')).profile.following, true)
  const feed = await t.s.feed(meNow)
  assert.deepEqual(feed.items.map((i) => i.kind).sort(), ['comment', 'favorite'])
  assert.equal(feed.items[0].user.username, 'arash_1')
  await t.s.updateProfile(me, { profilePublic: false })
  const hidden = (await t.s.profile(null, 'arash_1')).profile
  assert.equal(hidden.isPrivate, true); assert.deepEqual(hidden.comments, []); assert.deepEqual(hidden.favorites, [])
  assert.equal((await t.s.profile(me, 'arash_1')).profile.isPrivate, false, 'the owner still sees it')
  assert.deepEqual((await t.s.feed(meNow)).items, [], 'a private profile leaves the feed')
  await rejects(t.s.setFollow(meNow, 'arash_1', true), 'not_found')
  await rejects(t.s.profile(null, 'nobody_here'), 'not_found')
})
})
