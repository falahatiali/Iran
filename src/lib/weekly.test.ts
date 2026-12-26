import { test } from 'node:test'
import assert from 'node:assert/strict'
import { daysUntilPublic, publicAt, readingMinutes, releaseAt, weeklyState, WEEKLY_SLUG } from './weekly'
import { WEEKLY_PIECES, testPieces } from '../server/weekly/pieces'

test('a piece is scheduled, then members-only for seven days, then public; Tehran midnight is the edge', () => {
  const r = '2026-12-28'
  assert.equal(releaseAt(r), Date.UTC(2026, 11, 27, 20, 30))
  assert.equal(weeklyState(r, releaseAt(r) - 1, true), 'scheduled')
  assert.equal(weeklyState(r, releaseAt(r), true), 'early')
  assert.equal(weeklyState(r, publicAt(r) - 1, true), 'early')
  assert.equal(weeklyState(r, publicAt(r), true), 'public')
  // the admin's switch off: public from the first day, but still not before release
  assert.equal(weeklyState(r, releaseAt(r), false), 'public')
  assert.equal(weeklyState(r, releaseAt(r) - 1, false), 'scheduled')
  assert.equal(daysUntilPublic(publicAt(r), releaseAt(r)), 7)
  assert.equal(daysUntilPublic(publicAt(r), publicAt(r) - 1000), 1)
})

test('every piece is well formed: slug, date, words, sources, and links inside the site', () => {
  const slugs = new Set<string>()
  for (const p of WEEKLY_PIECES) {
    assert.match(p.slug, WEEKLY_SLUG)
    assert.ok(!slugs.has(p.slug), `${p.slug} twice`); slugs.add(p.slug)
    assert.ok(!p.slug.startsWith('e2e-'))
    assert.match(p.release, /^\d{4}-\d{2}-\d{2}$/)
    assert.ok(Number.isFinite(releaseAt(p.release)))
    assert.ok(p.title.length > 8 && p.lead.length > 40)
    assert.ok(p.sections.length >= 3 && p.sections.every((s) => s.title && s.paras.length > 0 && s.paras.every((x) => x.length > 20)))
    assert.ok(p.sources.length >= 2 && p.sources.every((s) => !s.url || s.url.startsWith('https://')))
    assert.ok(p.more.length >= 1 && p.more.every((m) => /^\/[a-z]/.test(m.href)))
    assert.ok(readingMinutes(p) >= 1)
  }
})

test('the test pieces follow the clock: one in its first week, one long public', () => {
  const now = Date.UTC(2027, 0, 10, 12)
  const [early, old] = testPieces(now)
  assert.equal(weeklyState(early.release, now, true), 'early')
  assert.equal(weeklyState(old.release, now, true), 'public')
})
