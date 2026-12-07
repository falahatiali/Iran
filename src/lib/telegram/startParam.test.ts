import assert from 'node:assert/strict'
import test from 'node:test'
import { HOME, isStartParam, miniAppLink, parseStartParam, targetHref, toStartParam, type MiniAppTarget } from './startParam'

test('festival, king and dynasty links open their pages', () => {
  assert.deepEqual(parseStartParam('festival-sadeh'), { kind: 'festival', slug: 'sadeh' })
  assert.deepEqual(parseStartParam('festival-chaharshanbe-suri'), { kind: 'festival', slug: 'chaharshanbe-suri' })
  assert.deepEqual(parseStartParam('king-cyrus-ii'), { kind: 'king', slug: 'cyrus-ii' })
  assert.deepEqual(parseStartParam('dynasty-sasanians'), { kind: 'dynasty', slug: 'sasanians' })
  assert.equal(targetHref(parseStartParam('festival-sadeh')), '/festivals/sadeh')
  assert.equal(targetHref(parseStartParam('king-cyrus-ii')), '/king/cyrus-ii')
})

test('the daily game, with or without an archive date (real calendar days only)', () => {
  assert.deepEqual(parseStartParam('chistan'), { kind: 'chistan' })
  assert.deepEqual(parseStartParam('chistan-20261207'), { kind: 'chistan', date: '2026-12-07' })
  assert.deepEqual(parseStartParam('chistan-20260231'), { kind: 'chistan' })
  assert.deepEqual(parseStartParam('chistan-xyz'), { kind: 'chistan' })
  assert.equal(targetHref({ kind: 'chistan', date: '2026-12-07' }), '/tg/chistan?d=2026-12-07')
})

test('fixed sections', () => {
  assert.equal(targetHref(parseStartParam('festivals')), '/festivals')
  assert.equal(targetHref(parseStartParam('kings')), '/kings')
  assert.equal(targetHref(parseStartParam('javidnaman')), '/event/dey-1404')
  assert.equal(targetHref(parseStartParam('home')), '/tg')
})

test('anything empty, malformed, outside the allowed alphabet or unknown opens home', () => {
  for (const s of [null, undefined, '', '   ', 'festival-', 'festival-Sadeh', 'festival--x', 'festival-../admin', 'king-a b', 'admin', 'x'.repeat(65), 'festival-sadeh?x=1', 'javascript-alert', '%2Fadmin', 'king_cyrus']) {
    assert.deepEqual(parseStartParam(s), HOME, String(s))
  }
})

test('the caller can refuse slugs it has no page for', () => {
  const known = (kind: string, slug: string) => kind === 'festival' && slug === 'sadeh'
  assert.deepEqual(parseStartParam('festival-sadeh', known), { kind: 'festival', slug: 'sadeh' })
  assert.deepEqual(parseStartParam('festival-made-up', known), HOME)
  assert.deepEqual(parseStartParam('king-cyrus-ii', known), HOME)
})

test('every target round-trips through its start param, which stays inside Telegram\'s alphabet', () => {
  const all: MiniAppTarget[] = [HOME, { kind: 'chistan' }, { kind: 'chistan', date: '2026-12-31' }, { kind: 'festival', slug: 'yalda' }, { kind: 'festivals' }, { kind: 'king', slug: 'darius-i' }, { kind: 'dynasty', slug: 'achaemenids' }, { kind: 'kings' }, { kind: 'javidnaman' }, { kind: 'birthday' }, { kind: 'birthday', day: '07-16' }]
  for (const t of all) {
    const p = toStartParam(t)
    if (t.kind !== 'home') assert.ok(isStartParam(p), p)
    assert.deepEqual(parseStartParam(p), t)
  }
})

test('«تولد تو در تاریخ ایران»: the screen, or one real Solar Hijri day of it', () => {
  assert.deepEqual(parseStartParam('birthday'), { kind: 'birthday' })
  assert.deepEqual(parseStartParam('birthday-0716'), { kind: 'birthday', day: '07-16' })
  assert.deepEqual(parseStartParam('birthday-1230'), { kind: 'birthday', day: '12-30' })
  for (const bad of ['birthday-0731', 'birthday-1301', 'birthday-0700', 'birthday-716', 'birthday-x']) assert.deepEqual(parseStartParam(bad), { kind: 'birthday' }, bad)
  assert.equal(targetHref({ kind: 'birthday', day: '07-16' }), '/tg/birthday?d=07-16')
  assert.equal(targetHref({ kind: 'birthday' }), '/tg/birthday')
})

test('direct Mini App links', () => {
  assert.equal(miniAppLink('https://t.me/iiraan_bot/app', { kind: 'festival', slug: 'sadeh' }), 'https://t.me/iiraan_bot/app?startapp=festival-sadeh')
  assert.equal(miniAppLink('https://t.me/iiraan_bot/app', HOME), 'https://t.me/iiraan_bot/app')
})
