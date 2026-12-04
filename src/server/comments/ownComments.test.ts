/* A reader's own comments: edit, delete, likes, the my-comments list. Each case runs once per storage adapter. */
import assert from 'node:assert/strict'
import { eachDriver, registered, rejects, setup } from '../accounts/testkit'

eachDriver((test, driver) => {
test('comments: authors edit (back to moderation, marked edited) and delete their own; others cannot', async () => {
  const t = await setup(driver)
  const { me } = await registered(t)
  const { me: other } = await registered(t, 'other@example.com', 'other-long-pass')
  const admin = await registered(t, 'admin@example.com', 'admin-long-pass')
  const c = await t.s.createComment(me, { path: '/king/cyrus-ii', body: 'نخستین نظر' }, t.req)
  await t.s.moderate(admin.me, c.id, 'approve')
  await rejects(t.s.editComment(other, c.id, 'دست‌کاری'), 'not_found')
  await rejects(t.s.deleteOwnComment(other, c.id), 'not_found')
  const e = await t.s.editComment(me, c.id, 'نظر ویرایش‌شده')
  assert.equal(e.status, 'pending')
  const row = (await t.storage.comments.findById(c.id))!
  assert.equal(row.body, 'نظر ویرایش‌شده'); assert.ok(row.editedAt)
  await t.s.moderate(admin.me, c.id, 'approve')
  const reply = await t.s.createComment(other, { path: '/king/cyrus-ii', parentId: c.id, body: 'پاسخ' }, t.req)
  await t.s.moderate(admin.me, reply.id, 'approve')
  assert.equal((await t.s.deleteOwnComment(me, c.id)).removed, 'soft')
  const list = await t.s.listForPage('/king/cyrus-ii', null)
  const head = list.find((x) => x.id === c.id)!
  assert.equal(head.deleted, true); assert.equal(head.body, ''); assert.equal(head.authorName, null)
  assert.ok(list.find((x) => x.id === reply.id), 'the reply stays')
  await rejects(t.s.editComment(me, c.id, 'دوباره'), 'not_found')
  const lone = await t.s.createComment(me, { path: '/', body: 'تنها' }, t.req)
  assert.equal((await t.s.deleteOwnComment(me, lone.id)).removed, 'hard')
  assert.equal(await t.storage.comments.findById(lone.id), null)
})

test('likes: only on published comments, toggled, counted; my comments list with likes', async () => {
  const t = await setup(driver)
  const { me } = await registered(t)
  const { me: other } = await registered(t, 'other@example.com', 'other-long-pass')
  const admin = await registered(t, 'admin@example.com', 'admin-long-pass')
  const c = await t.s.createComment(me, { path: '/king/cyrus-ii', body: 'نظر' }, t.req)
  await rejects(t.s.toggleLike(other, c.id), 'not_found')
  await t.s.moderate(admin.me, c.id, 'approve')
  assert.deepEqual(await t.s.toggleLike(other, c.id), { id: c.id, liked: true, likes: 1 })
  const seen = (await t.s.listForPage('/king/cyrus-ii', other)).find((x) => x.id === c.id)!
  assert.equal(seen.likes, 1); assert.equal(seen.liked, true)
  assert.equal(seen.authorUsername, me.username, 'public profiles are linked from comments')
  const mine = await t.s.myComments(me, {})
  assert.equal(mine.total, 1); assert.equal(mine.items[0].likes, 1)
  assert.deepEqual(await t.s.toggleLike(other, c.id), { id: c.id, liked: false, likes: 0 })
})
})
