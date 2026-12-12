import assert from 'node:assert/strict'
import { test } from 'node:test'
import { DOORS, QUESTIONS } from '../../data/compass'
import { kingPaths, publicPaths } from '../publicPaths'
import { exploreHrefs } from '../../components/explore/catalog'
import { chosenTags, complete, route, RESULT_SIZE } from './compass'

test('every page the compass can send to exists', () => {
  const real = new Set([...publicPaths(), ...kingPaths(), ...exploreHrefs()])
  for (const d of DOORS) assert.ok(real.has(d.href), `${d.href} is not a page of the site`)
  assert.equal(new Set(DOORS.map((d) => d.href)).size, DOORS.length, 'a page appears once')
})

test('every answer leads somewhere: five pages, none repeated', () => {
  const walk = (i: number, acc: number[]): void => {
    if (i === QUESTIONS.length) {
      const r = route(acc)
      assert.equal(r.length, RESULT_SIZE, `answers ${acc.join(',')} give ${r.length}`)
      assert.equal(new Set(r.map((d) => d.href)).size, r.length)
      return
    }
    for (let a = 0; a < QUESTIONS[i].options.length; a++) walk(i + 1, [...acc, a])
  }
  walk(0, [])
})

test('the era answer keeps other eras out of the first place', () => {
  const ancient = route([3, 0, 2, 1])
  assert.ok(ancient.slice(0, 3).every((d) => !d.tags.includes('modern') && !d.tags.includes('medieval')), 'law + ancient + read')
  assert.ok(ancient.some((d) => d.href === '/cylinder' || d.href === '/king/cyrus-ii'))
  const modern = route([3, 2, 2, 1])
  assert.equal(modern[0].href, '/event/mashruteh')
})

test('the same answers give the same route; an unanswered question adds nothing', () => {
  assert.deepEqual(route([0, 1, 0, 1]).map((d) => d.href), route([0, 1, 0, 1]).map((d) => d.href))
  assert.deepEqual(chosenTags([null, null, null, null]), [])
  assert.equal(complete([0, 1, 2, null]), false)
  assert.equal(complete([0, 1, 2, 1]), true)
})
