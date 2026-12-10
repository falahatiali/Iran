import assert from 'node:assert/strict'
import { test } from 'node:test'
import { BADGES, badgeProgress, evaluateBadges, nearestBadge, newlyEarned } from './badges'
import { CATALOG } from './testkit'
import { dynastyCount } from './catalog'
import { passportCatalog } from '../../server/passport/catalog'
import type { StampId } from './stamps'

const earned = (held: StampId[]) => evaluateBadges(CATALOG, held).filter((p) => p.earned).map((p) => p.badge.id)
const byId = (held: StampId[], id: string) => evaluateBadges(CATALOG, held).find((p) => p.badge.id === id)!

test('badge ids are unique and every badge has a name, a hint and a glyph', () => {
  assert.equal(new Set(BADGES.map((b) => b.id)).size, BADGES.length)
  for (const b of BADGES) assert.ok(b.name && b.hint && b.glyph, b.id)
})

test('an empty passport has no badge and nothing to nudge toward', () => {
  assert.deepEqual(earned([]), [])
  assert.equal(nearestBadge(evaluateBadges(CATALOG, [])), null)
})

test('era badges need every dynasty of the era; «پیش از اسلام» needs both early eras', () => {
  assert.deepEqual(earned(['dynasty:elam']), ['first-stamp'])
  assert.deepEqual(earned(['dynasty:elam', 'dynasty:medes']), ['first-stamp', 'ancient'])
  assert.deepEqual(earned(['dynasty:elam', 'dynasty:medes', 'dynasty:sasanians']), ['first-stamp', 'ancient', 'classical', 'pre-islamic'])
  assert.deepEqual(byId(['dynasty:elam'], 'pre-islamic'), { badge: BADGES.find((b) => b.id === 'pre-islamic'), have: 1, need: 3, earned: false, missing: ['dynasty:medes', 'dynasty:sasanians'] })
})

test('counted badges: ten of the middle centuries is capped at what the era has; half of all dynasties rounds up', () => {
  assert.equal(byId([], 'medieval-ten').need, 3)
  assert.ok(byId(['dynasty:samanids', 'dynasty:buyids', 'dynasty:seljuks'], 'medieval-ten').earned)
  assert.equal(byId([], 'half-way').need, 4) // 8 dynasties
  assert.equal(byId(['dynasty:elam', 'dynasty:medes', 'dynasty:sasanians'], 'half-way').earned, false)
  assert.ok(byId(['dynasty:elam', 'dynasty:medes', 'dynasty:sasanians', 'dynasty:samanids'], 'half-way').earned)
})

test('«پنج دوران» counts eras with a stamp and points at the first dynasty of each missing era', () => {
  const p = byId(['dynasty:medes', 'dynasty:seljuks'], 'every-era')
  assert.equal(p.have, 2); assert.equal(p.need, 5); assert.equal(p.earned, false)
  assert.deepEqual(p.missing, ['dynasty:sasanians', 'dynasty:safavids', 'dynasty:qajars'])
  assert.ok(byId(['dynasty:elam', 'dynasty:sasanians', 'dynasty:buyids', 'dynasty:safavids', 'dynasty:qajars'], 'every-era').earned)
})

test('ruler dossiers, the birthday and a quiz week each have their badge', () => {
  const ten = Array.from({ length: 10 }, (_, i) => `figure:king-${i}` as StampId)
  assert.ok(earned(ten).includes('figures-ten'))
  assert.equal(byId(ten.slice(0, 9), 'figures-ten').have, 9)
  assert.ok(earned(['birthday']).includes('birthday'))
  assert.ok(earned(['quiz-week']).includes('quiz-week'))
  assert.equal(earned(['quiz']).includes('quiz-week'), false)
})

test('stamps of things the catalog does not hold count for nothing', () => {
  assert.deepEqual(earned(['dynasty:atlantis', 'figure:nobody']), [])
})

test('newly earned: only the badges that came with the new stamps', () => {
  const before = evaluateBadges(CATALOG, ['dynasty:elam'])
  const after = evaluateBadges(CATALOG, ['dynasty:elam', 'dynasty:medes'])
  assert.deepEqual(newlyEarned(before, after).map((b) => b.id), ['ancient'])
  assert.deepEqual(newlyEarned(after, after), [])
})

test('the nearest badge is the begun one with the fewest stamps left; ties go to the first declared', () => {
  assert.equal(nearestBadge(evaluateBadges(CATALOG, ['dynasty:elam']))!.badge.id, 'ancient')
  // «دوران کلاسیک» is one stamp away too, but not begun; «پیش از اسلام» is
  const p = nearestBadge(evaluateBadges(CATALOG, ['dynasty:elam', 'dynasty:medes', 'dynasty:samanids']))!
  assert.equal(p.badge.id, 'pre-islamic')
  assert.equal(p.need - p.have, 1)
})

test('with the real catalog every badge can be earned', () => {
  const c = passportCatalog()
  assert.equal(c.eras.length, 5)
  assert.ok(dynastyCount(c) >= 40)
  for (const b of BADGES) {
    const p = badgeProgress(c, b, new Set())
    assert.ok(p.need >= 1 && p.need <= Math.max(p.missing.length, 1), `${b.id}: need ${p.need} of ${p.missing.length}`)
  }
  const everything = [...c.eras.flatMap((e) => e.dynasties.map((x) => `dynasty:${x.slug}` as StampId)), ...Object.keys(c.figures).map((s) => `figure:${s}` as StampId), 'birthday', 'today', 'quiz', 'quiz-week'] as StampId[]
  assert.deepEqual(evaluateBadges(c, everything).filter((p) => !p.earned).map((p) => p.badge.id), [])
})
