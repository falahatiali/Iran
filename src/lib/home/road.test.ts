import assert from 'node:assert/strict'
import { test } from 'node:test'
import { firstSentence, roadLegs, roadProgress, type RoadStop } from './road'

const stop = (slug: string, start: number, great: boolean, kings: string[] = [], era: RoadStop['era'] = 'ancient'): RoadStop =>
  ({ slug, name: slug, start, end: start + 10, era, capital: '', accent: '#000', rulers: 1, great, line: '', kings: kings.map((k) => ({ href: `/king/${k}`, title: k })) })

const STOPS = [stop('a', 1, true, ['a1']), stop('b', 2, false), stop('c', 3, true, ['c1', 'c2']), stop('d', 4, true, [], 'modern')]

test('firstSentence keeps a short summary whole and cuts a long one at a real sentence end', () => {
  assert.equal(firstSentence('کوتاه و بس.'), 'کوتاه و بس.')
  const long = `${'الف '.repeat(20)}در ۵۵۰ پ.م. چنین شد و ادامه یافت. ${'ب '.repeat(60)}پایان.`
  const cut = firstSentence(long)
  assert.ok(cut.endsWith('ادامه یافت.'), cut)
  const noEnd = 'ج '.repeat(120).trim()
  assert.equal(firstSentence(noEnd), noEnd)
})

test('roadLegs groups the stops by era, in the order of time', () => {
  const legs = roadLegs([STOPS[3], STOPS[2], STOPS[0], STOPS[1]], { ancient: 'باستان', modern: 'معاصر' })
  assert.deepEqual(legs.map((l) => [l.name, l.stops.map((s) => s.slug)]), [['باستان', ['a', 'b', 'c']], ['معاصر', ['d']]])
})

test('roadProgress: a fresh reader starts at the first great station', () => {
  const p = roadProgress(STOPS, {})
  assert.equal(p.fresh, true)
  assert.deepEqual([p.done, p.total, p.next?.slug], [0, 3, 'a'])
})

test('roadProgress: a dossier counts for its dynasty, and the next stop is after the furthest one seen', () => {
  const p = roadProgress(STOPS, { '/king/c2': {}, '/dynasty/b': {} })
  assert.deepEqual([...p.seen].sort(), ['b', 'c'])
  assert.deepEqual([p.done, p.next?.slug, p.fresh], [1, 'd', false])
  // the end of the road reached with a gap behind: the gap is offered, never nothing
  assert.equal(roadProgress(STOPS, { '/dynasty/d': {} }).next?.slug, 'a')
  const all = roadProgress(STOPS, { '/dynasty/a': {}, '/dynasty/c': {}, '/dynasty/d': {} })
  assert.deepEqual([all.done, all.next], [3, null])
})
