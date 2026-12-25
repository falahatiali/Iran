import assert from 'node:assert/strict'
import { test } from 'node:test'
import { featureLabel, FUNNELS, shapeFunnel, stepLabel, type StepTally } from './funnels'
import { FEATURE_RE, STEP_RE } from './audience'

const t = (step: string, visits: number, events = visits, firstAt = 0): StepTally => ({ step, events, visits, people: 0, firstAt, lastAt: firstAt })

test('every road in the catalog uses ids the log accepts, and names no step twice', () => {
  for (const [id, f] of Object.entries(FUNNELS)) {
    assert.match(id, FEATURE_RE)
    assert.ok(f.label.trim(), id)
    assert.equal(new Set(f.path).size, f.path.length, id)
    for (const s of f.path) assert.match(s, STEP_RE, `${id}/${s}`)
  }
})

test('a funnel is laid on its road: fixed order, drop from the step before, the goal against the head', () => {
  const r = shapeFunnel('duel', [t('finish', 20), t('answer', 60, 300), t('open', 100, 140), t('start', 80), t('review-open', 5), t('save-failed', 9)])
  assert.deepEqual(r.steps.map((s) => [s.step, s.main, s.fromPrev, s.fromFirst]), [
    ['open', true, null, null], ['start', true, 80, 80], ['answer', true, 75, 60], ['finish', true, 33, 20], ['share', true, 0, 0],
    ['save-failed', false, null, null], ['review-open', false, null, null],
  ])
  assert.equal(r.conversion, 0)
  assert.equal(shapeFunnel('rah-khun', [t('start', 10), t('reveal', 10), t('win', 4)]).conversion, 40)
})

test('a share never passes a hundred, and an empty head divides nothing', () => {
  const r = shapeFunnel('comment', [t('posted', 7), t('submit', 5)])
  assert.deepEqual(r.steps.map((s) => s.fromPrev), [null, 100])
  assert.equal(shapeFunnel('comment', [t('posted', 3)]).conversion, 0)
  assert.equal(shapeFunnel('comment', []).steps.length, 2)
})

test('a feature without a road keeps the order of first sight and has no conversion', () => {
  const r = shapeFunnel('unknown-thing', [t('b', 1, 1, 200), t('a', 9, 9, 300), t('c', 2, 2, 100)])
  assert.deepEqual(r.steps.map((s) => s.step), ['c', 'b', 'a'])
  assert.equal(r.conversion, null)
  assert.equal(featureLabel('unknown-thing'), 'unknown-thing')
  assert.equal(stepLabel('open'), 'باز کردن')
  assert.equal(stepLabel('never-named'), null)
})
