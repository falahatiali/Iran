/* Reading progress sync, suggestions and favorite figures. Each case runs once per storage adapter. */
import assert from 'node:assert/strict'
import { cleanEntries } from './library'
import { eachDriver, registered, rejects, setup } from './testkit'

eachDriver((test, driver) => {
test('reading sync: merges, cleans untrusted entries, and is idempotent', async () => {
  const t = await setup(driver)
  const { me } = await registered(t)
  const now = t.now()
  const r = await t.s.syncReading(me, [
    { key: 'king:cyrus-ii', path: '/king/cyrus-ii', title: 'کوروش بزرگ', kind: 'king', percent: 55, updatedAt: now - 1000 },
    { key: 'BAD KEY', path: '/x', title: 't', percent: 50 },
    { key: 'page:evil', path: 'javascript:alert(1)', title: 't', percent: 50 },
    { key: 'king:darius-i', path: '/king/darius-i', title: '<b>داریوش</b>', kind: 'king', percent: 140, updatedAt: now + 9e9 },
  ])
  assert.deepEqual(r.items.map((i) => i.key).sort(), ['king:cyrus-ii', 'king:darius-i'])
  const d = r.items.find((i) => i.key === 'king:darius-i')!
  assert.equal(d.percent, 100); assert.ok(d.updatedAt <= now, 'no future times'); assert.ok(d.completedAt)
  const again = await t.s.syncReading(me, [{ key: 'king:cyrus-ii', path: '/king/cyrus-ii', title: 'کوروش بزرگ', kind: 'king', percent: 30, updatedAt: now }])
  assert.equal(again.items.find((i) => i.key === 'king:cyrus-ii')!.percent, 55, 'the furthest point is kept')
  await rejects(t.s.syncReading(null, []), 'unauthorized')
  assert.deepEqual(cleanEntries([{ key: 'a', path: '/', title: 'x', percent: 0 }], now), [], 'zero progress is not reading')
})

test('suggestions: half-read pages first, then the same dynasty as a favorite, never what was finished', async () => {
  const t = await setup(driver)
  const { me } = await registered(t)
  await t.s.setFavorite(me, 'cyrus-ii', true)
  await t.s.syncReading(me, [
    { key: 'king:darius-i', path: '/king/darius-i', title: 'داریوش', kind: 'king', percent: 40, updatedAt: t.now() },
    { key: 'king:xerxes-i', path: '/king/xerxes-i', title: 'خشایارشا', kind: 'king', percent: 100, updatedAt: t.now() },
  ])
  const { items } = await t.s.suggestions(me)
  assert.equal(items[0].path, '/king/darius-i')
  assert.ok(!items.some((i) => i.path === '/king/xerxes-i'))
  assert.ok(items.some((i) => i.kind === 'king' && /هم‌دودمان/.test(i.reason)))
  assert.ok(items.length >= 6)
})

test('favorites: only real figures; signed-out hearts merge on sign-in', async () => {
  const t = await setup(driver)
  const { me } = await registered(t)
  await rejects(t.s.setFavorite(me, 'no-such-king', true), 'not_found')
  await t.s.setFavorite(me, 'darius-i', true)
  const r = await t.s.syncFavorites(me, ['cyrus-ii', 'darius-i', 'nope', 42])
  assert.deepEqual(r.figures.map((f) => f.slug).sort(), ['cyrus-ii', 'darius-i'])
  assert.ok(r.figures.every((f) => f.name && f.path.startsWith('/king/')))
  await t.s.setFavorite(me, 'darius-i', false)
  assert.deepEqual((await t.s.favorites(me)).figures.map((f) => f.slug), ['cyrus-ii'])
})
})
