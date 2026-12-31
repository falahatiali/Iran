import assert from 'node:assert/strict'
import { test } from 'node:test'
import { SAFARNAMEH_TEXT } from '../../data/safarnameh/readAll'
import { metaDescriptionProblem } from '../persianStyle/meta'
import { cleanPosition, hereAt, newLegs, parseSection, project, routeThrough, sentenceNaming, visitsIn, visitsThrough, VISITS } from './model'

test('section parameter: whole numbers 1 to 100 only', () => {
  assert.equal(parseSection('7'), 7); assert.equal(parseSection('100'), 100)
  for (const bad of ['0', '101', '1.5', '-3', 'x', '', undefined, null, '007x']) assert.equal(parseSection(bad), null)
  assert.equal(cleanPosition({ section: '12' }), 12); assert.equal(cleanPosition({ section: 'a' }), null); assert.equal(cleanPosition(null), null)
})
test('route so far: nothing before the first stop, grows with the section, never shrinks, and only joins sure places', () => {
  assert.deepEqual(routeThrough(0), []); assert.equal(hereAt(0), null)
  let last = 0
  for (let n = 1; n <= 100; n++) {
    const legs = routeThrough(n)
    assert.ok(legs.length >= last, `shrinks at ${n}`); last = legs.length
    for (const l of legs) assert.ok(l.from.certainty === 'sure' && l.to.certainty === 'sure')
    for (let i = 1; i < legs.length; i++) assert.equal(legs[i].from.id, legs[i - 1].to.id, 'legs are joined end to end')
  }
  assert.deepEqual(routeThrough(1), [])
  assert.equal(routeThrough(4).map((l) => `${l.from.id}>${l.to.id}`).join(), 'merv>sarakhs,sarakhs>nishapur')
  assert.equal(newLegs(4).length, 2); assert.equal(newLegs(2).length, 0)
  assert.equal(hereAt(2)!.place.id, 'merv'); assert.equal(hereAt(100)!.place.id, 'balkh')
})
test('the doubtful places are marked but do not bend the line', () => {
  assert.ok(visitsIn(13).some((v) => v.place.id === 'van' && v.place.certainty === 'uncertain'))
  assert.ok(!routeThrough(13).some((l) => l.from.id === 'van' || l.to.id === 'van'))
  assert.ok(routeThrough(13).some((l) => l.from.id === 'khoy' && l.to.id === 'ahlat'))
  assert.equal(visitsThrough(100).length, VISITS.length)
})
test('the base map: the same projection as data/basemap.ts (longitude 18 is the left edge, 49E 31N is the middle)', () => {
  const [x0] = project(31, 18); assert.ok(Math.abs(x0) < 0.5)
  const [cx, cy] = project(31, 49); assert.ok(Math.abs(cx - 400) < 1e-9 && Math.abs(cy - 230) < 1e-9)
  const [, north] = project(40, 49), [, south] = project(20, 49); assert.ok(north < cy && south > cy)
})
test('the sentence for a place comes from the book itself', () => {
  const s = SAFARNAMEH_TEXT[24]
  const r = sentenceNaming(s, 'صیدا')!
  assert.ok(s.text.includes(r.text.replace(/^…|…$/g, '')) || r.inHeading)
  const amid = sentenceNaming(SAFARNAMEH_TEXT[16], 'آمد', 'شهر آمد')!
  assert.ok(amid.text.includes('شهر آمد'))
  assert.equal(sentenceNaming(SAFARNAMEH_TEXT[24], 'اسوان'), null)
})

test('every section has a meta description of 120 to 155 characters', async () => {
  const { descriptionFor } = await import('./model')
  for (let n = 1; n <= 100; n++) { const d = descriptionFor(n, SAFARNAMEH_TEXT[n]); assert.equal(metaDescriptionProblem(d), null, `section ${n}: ${d}`); assert.ok(/[.؟!]$/.test(d)) }
})
