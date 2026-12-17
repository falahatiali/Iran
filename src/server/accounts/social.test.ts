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
  assert.deepEqual(await t.s.setFollow(meNow, 'arash_1', true), { on: true, requested: false, followers: 1 })
  assert.equal((await t.s.profile(meNow, 'arash_1')).profile.following, true)
  const feed = await t.s.feed(meNow)
  assert.deepEqual(feed.items.map((i) => i.kind).sort(), ['comment', 'favorite'])
  assert.equal(feed.items[0].user.username, 'arash_1')
  await t.s.updateProfile(me, { profilePublic: false })
  const hidden = (await t.s.profile(null, 'arash_1')).profile
  assert.equal(hidden.isPrivate, true); assert.deepEqual(hidden.comments, []); assert.deepEqual(hidden.favorites, [])
  assert.equal((await t.s.profile(me, 'arash_1')).profile.isPrivate, false, 'the owner still sees it')
  assert.equal((await t.s.profile(meNow, 'arash_1')).profile.isPrivate, false, 'a follower from before stays inside')
  await rejects(t.s.profile(null, 'nobody_here'), 'not_found')
})

test('a private profile: follow is a request its owner answers; lists, discover, likes and the new switches', async () => {
  const t = await setup(driver)
  const { me: owner } = await registered(t)
  await t.s.updateProfile(owner, { username: 'arash_1', profilePublic: false })
  const fan = (await registered(t, 'fan@example.com', 'fan-long-password', 'Fan Reader')).me
  const other = (await registered(t, 'other@example.com', 'other-long-password', 'Other Reader')).me
  await t.s.updateProfile(fan, { username: 'fan_1' }); await t.s.updateProfile(other, { username: 'other_1' })

  assert.deepEqual(await t.s.setFollow(fan, 'arash_1', true), { on: false, requested: true, followers: 0 })
  assert.deepEqual(await t.s.setFollow(fan, 'arash_1', true), { on: false, requested: true, followers: 0 }, 'asking twice is one request')
  let p = (await t.s.profile(fan, 'arash_1')).profile
  assert.deepEqual([p.isPrivate, p.locked, p.followState, p.following], [true, true, 'requested', false])
  assert.equal((await t.s.feed(owner)).requests, 1)
  assert.deepEqual((await t.s.followRequests(owner)).people.map((x) => x.username), ['fan_1'])
  await rejects(t.s.people(fan, { username: 'arash_1', dir: 'followers' }), 'not_found')
  await rejects(t.s.answerRequest(other, 'fan_1', true), 'not_found')

  assert.deepEqual(await t.s.answerRequest(owner, 'fan_1', true), { requests: 0, followers: 1 })
  p = (await t.s.profile(fan, 'arash_1')).profile
  assert.deepEqual([p.isPrivate, p.locked, p.followState], [false, true, 'following'])
  assert.equal((await t.s.profile(owner, 'fan_1')).profile.followsYou, true)
  assert.equal((await t.s.profile(other, 'arash_1')).profile.isPrivate, true)

  // a request can be taken back, declined, and a follower can be removed
  await t.s.setFollow(other, 'arash_1', true)
  await t.s.setFollow(other, 'arash_1', false)
  assert.equal((await t.s.followRequests(owner)).people.length, 0)
  await t.s.setFollow(other, 'arash_1', true)
  assert.deepEqual(await t.s.answerRequest(owner, 'other_1', false), { requests: 0, followers: 1 })
  assert.deepEqual(await t.s.removeFollower(owner, 'fan_1'), { followers: 0 })
  assert.equal((await t.s.profile(fan, 'arash_1')).profile.isPrivate, true)

  // opening the profile lets in whoever is waiting
  await t.s.setFollow(other, 'arash_1', true)
  await t.s.updateProfile(owner, { profilePublic: true })
  assert.equal((await t.s.profile(other, 'arash_1')).profile.followState, 'following')

  // lists page by cursor, and each row says how the viewer stands to that reader
  await t.s.setFollow(fan, 'arash_1', true)
  await t.s.setFollow(owner, 'fan_1', true)
  const followers = await t.s.people(null, { username: 'arash_1', dir: 'followers' })
  assert.deepEqual(followers.people.map((x) => x.username).sort(), ['fan_1', 'other_1']); assert.equal(followers.next, null)
  const seenByFan = await t.s.people(fan, { username: 'arash_1', dir: 'followers' })
  assert.equal(seenByFan.people.find((x) => x.username === 'fan_1')!.isMe, true)
  assert.deepEqual((await t.s.people(owner, { username: 'arash_1', dir: 'following' })).people.map((x) => [x.username, x.state]), [['fan_1', 'following']])

  // discover: public readers, never the viewer; a search finds by name or handle
  assert.deepEqual((await t.s.discover(other, {})).people.map((x) => x.username), ['fan_1'], 'already-followed readers are not suggested')
  assert.deepEqual((await t.s.discover(null, { search: 'arash' })).people.map((x) => x.username), ['arash_1'])
  assert.deepEqual((await t.s.discover(other, { search: '@other' })).people, [])

  // favourites and likes: each has its own switch
  await t.s.setFavorite(owner, 'cyrus-ii', true)
  assert.equal((await t.s.profile(null, 'arash_1')).profile.favorites.length, 1)
  await t.s.updateProfile(owner, { showFavorites: false })
  assert.equal((await t.s.profile(null, 'arash_1')).profile.favorites.length, 0)
  assert.equal((await t.s.profile(owner, 'arash_1')).profile.favorites.length, 1, 'the owner still sees them')
  assert.equal((await t.s.feed(fan)).items.filter((i) => i.kind === 'favorite').length, 0)
  const post = await t.s.agoraPost(fan, { body: 'درود بر دوستداران تاریخ ایران، این نخستین نوشتهٔ من است.' }, t.req)
  await t.s.agoraLike(owner, { id: post.post.id, on: true })
  await rejects(t.s.agoraFeed(null, { scope: 'liked', by: 'arash_1' }), 'not_found')
  assert.equal((await t.s.agoraFeed(owner, { scope: 'liked', by: 'arash_1' })).posts.length, 1)
  await t.s.updateProfile(owner, { showLikes: true })
  assert.deepEqual((await t.s.agoraFeed(null, { scope: 'liked', by: 'arash_1' })).posts.map((x) => x.id), [post.post.id])
  assert.equal((await t.s.agoraFeed(null, { scope: 'user', by: 'fan_1', only: 'posts' })).posts.length, 1)
  assert.equal((await t.s.agoraFeed(null, { scope: 'user', by: 'fan_1', only: 'replies' })).posts.length, 0)
  const st = (await t.s.profile(null, 'fan_1')).profile
  assert.equal(st.stats.posts, 1); assert.equal(st.stats.likes, 1); assert.equal(st.standing!.points, 4)
  const s = await t.s.settings(owner)
  assert.deepEqual([s.showFavorites, s.showLikes, s.journeyOff, s.profilePublic], [false, true, false, true])
  await rejects(t.s.profile(null, 'nobody_here'), 'not_found')
})
})
