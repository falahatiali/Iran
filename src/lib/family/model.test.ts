import assert from 'node:assert/strict'
import { test } from 'node:test'
import { dynasties } from '../../data/dynasties'
import { cleanPeople, generations, gregorianOf, inOffice, layoutScroll, problems, type Person, type Reign } from './model'
import { reignsOf } from './reigns'

const P = (id: string, name: string, born: number, parents: string[] = [], extra: Partial<Person> = {}): Person => ({ id, name, born, parents, ...extra })

test('cleaning: bad rows, duplicate ids, impossible years, strangers as parents and long names are fixed', () => {
  const raw = [
    { id: 'a', name: '  Ali   Reza  ', born: 1300, died: 1290, parents: ['a', 'zz', 'b'] },
    { id: 'b', name: 'Bahar', born: 1275, town: { slug: 'isfahan', name: 'اصفهان' }, parents: [] },
    { id: 'b', name: 'dup', born: 1200 }, { id: 'c', name: '', born: 1300 }, { id: 'd', name: 'x', born: 3000 }, null, 7,
    { id: 'e', name: 'x'.repeat(99), born: 1400, parents: ['a', 'b', 'a'] },
  ]
  const out = cleanPeople(raw, 1405)
  assert.deepEqual(out.map((p) => p.id), ['a', 'b', 'e'])
  assert.equal(out[0].name, 'Ali Reza'); assert.equal(out[0].died, undefined); assert.deepEqual(out[0].parents, ['b'])
  assert.equal(out[1].town?.slug, 'isfahan'); assert.equal(out[2].name.length, 40); assert.deepEqual(out[2].parents, ['a', 'b'])
  assert.deepEqual(cleanPeople('nope', 1405), [])
})
test('cleaning breaks a cycle of parents; it never leaves one', () => {
  const out = cleanPeople([{ id: 'a', name: 'A', born: 1300, parents: ['b'] }, { id: 'b', name: 'B', born: 1270, parents: ['a'] }], 1405)
  const g = generations(out)
  assert.ok(g.get('a') !== undefined && g.get('b') !== undefined)
})
test('generations: roots at 0, a child below its lowest parent', () => {
  const g = generations([P('a', 'A', 1250), P('b', 'B', 1255), P('c', 'C', 1280, ['a', 'b']), P('d', 'D', 1300, ['c']), P('e', 'E', 1301, ['b'])])
  assert.deepEqual([...g.entries()], [['a', 0], ['b', 0], ['c', 1], ['d', 2], ['e', 1]])
})
test('problems are said in words and never block', () => {
  const ps = [P('a', 'اکبر', 1300), P('c', 'سارا', 1290, ['a'])]
  assert.equal(problems(ps).length, 1)
  assert.equal(problems([P('a', 'اکبر', 1250, [], { died: 1260 }), P('c', 'سارا', 1290, ['a'])]).length, 1)
  assert.equal(problems([P('a', 'اکبر', 1250), P('c', 'سارا', 1290, ['a'])]).length, 0)
})
test('in office: the site’s own reigns, read by adding 621; the Islamic Republic as itself', () => {
  const reigns = reignsOf(dynasties)
  assert.equal(gregorianOf(1300), 1921)
  const r1300 = inOffice(1300, reigns)
  assert.ok(r1300.length >= 1 && r1300.every((r) => r.start <= 1921 && (r.end ?? 9999) >= 1921))
  assert.ok(r1300.some((r) => r.dynastySlug === 'qajars' || r.dynastySlug === 'pahlavis'))
  const late = inOffice(1390, reigns)
  assert.ok(late.some((r) => r.kind === 'dynasty' && r.dynastySlug === 'islamic-republic'))
  assert.ok(late.every((r) => r.kind === 'dynasty'))
  const fake: Reign[] = [{ kind: 'ruler', id: 'x', name: 'X', dynastySlug: 'd', dynastyName: 'D', start: 1900, end: 1920 }]
  assert.equal(inOffice(1279, fake).length, 1)   // 1900
  assert.equal(inOffice(1300, fake).length, 0)   // 1921
})
test('layout: one row per generation, nothing overlaps, links join parent to child, an empty list is a small sheet', () => {
  const people = [P('a', 'A', 1250), P('b', 'B', 1255), P('c', 'C', 1280, ['a', 'b']), P('d', 'D', 1282, ['a']), P('e', 'E', 1305, ['c'])]
  const l = layoutScroll(people, () => [])
  assert.equal(new Set(l.nodes.map((n) => n.y)).size, 3)
  for (const x of l.nodes) for (const y of l.nodes) if (x !== y && x.y === y.y) assert.ok(x.x + l.boxW <= y.x || y.x + l.boxW <= x.x)
  assert.equal(l.links.length, 4)
  assert.ok(l.nodes.every((n) => n.x >= 0 && n.x + l.boxW <= l.width && n.y + l.boxH <= l.height))
  const empty = layoutScroll([], () => [])
  assert.deepEqual(empty.nodes, [])
})
