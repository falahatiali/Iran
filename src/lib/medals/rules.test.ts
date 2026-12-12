import assert from 'node:assert/strict'
import { test } from 'node:test'
import { dynasties } from '../../data/dynasties'
import { DYNASTY_MEDALS, GRAND_MEDALS, MEDALS, medalById, medalOfDynasty, medalsToReview } from './catalog'
import { GOLD_CAP, SILVER_CAP, earnedGrades, nextStep, rulersNeeded, standings, type Shelf } from './rules'

const shelves: Shelf[] = dynasties.map((d) => ({ dynasty: d.slug, rulers: d.rulers.map((r) => r.id) }))
const grade = (held: string[], slug: string) => standings(shelves, new Set(held)).find((s) => s.medal.id === slug)!.grade

test('every dynasty has exactly one medal, and the ids are unique', () => {
  assert.equal(DYNASTY_MEDALS.length, dynasties.length)
  assert.deepEqual(DYNASTY_MEDALS.map((m) => m.dynasty).sort(), dynasties.map((d) => d.slug).sort())
  assert.equal(new Set(MEDALS.map((m) => m.id)).size, MEDALS.length)
  for (const m of DYNASTY_MEDALS) assert.equal(m.id, m.dynasty, 'a dynasty medal is named by its dynasty')
  for (const m of GRAND_MEDALS) assert.ok(m.id.startsWith('grand-') && m.dynasty === null)
  assert.equal(medalOfDynasty('elam')?.id, 'elam')
  assert.equal(medalById('nope'), null)
})

test('every medal has a name, a motif sentence, and no leftover marks', () => {
  for (const m of MEDALS) {
    assert.match(m.name, /^نشان /, m.id)
    assert.ok(m.motif.length > 30 && m.motif.endsWith('.'), m.id)
    assert.ok(!/[٠-٩0-9]/.test(m.name), `${m.id}: digits in a name`)
  }
  assert.ok(medalsToReview().length > 0 && medalsToReview().every((m) => m.review))
})

test('how many rulers silver and gold ask for', () => {
  assert.deepEqual(rulersNeeded(0), { silver: 1, gold: 1 })
  assert.deepEqual(rulersNeeded(1), { silver: 1, gold: 1 })
  assert.deepEqual(rulersNeeded(2), { silver: 1, gold: 2 })
  assert.deepEqual(rulersNeeded(7), { silver: 4, gold: 7 })
  assert.deepEqual(rulersNeeded(31), { silver: SILVER_CAP, gold: GOLD_CAP })
})

test('bronze needs the dynasty page; silver half the rulers; gold all of them (capped)', () => {
  const ach = shelves.find((s) => s.dynasty === 'achaemenids')!
  const figs = ach.rulers.map((r) => `figure:${r}`)
  assert.equal(grade([], 'achaemenids'), 0)
  assert.equal(grade(figs, 'achaemenids'), 0, 'rulers alone earn nothing: the dynasty page is the way in')
  assert.equal(grade(['dynasty:achaemenids'], 'achaemenids'), 1)
  assert.equal(grade(['dynasty:achaemenids', ...figs.slice(0, SILVER_CAP - 1)], 'achaemenids'), 1)
  assert.equal(grade(['dynasty:achaemenids', ...figs.slice(0, SILVER_CAP)], 'achaemenids'), 2)
  assert.equal(grade(['dynasty:achaemenids', ...figs.slice(0, GOLD_CAP - 1)], 'achaemenids'), 2)
  assert.equal(grade(['dynasty:achaemenids', ...figs.slice(0, GOLD_CAP)], 'achaemenids'), 3)
  assert.equal(grade(['dynasty:achaemenids', ...figs], 'achaemenids'), 3)
})

test('a dynasty with a single ruler goes bronze, then straight to gold', () => {
  const j = shelves.find((s) => s.rulers.length === 1)!
  assert.equal(grade([`dynasty:${j.dynasty}`], j.dynasty), 1)
  assert.equal(grade([`dynasty:${j.dynasty}`, `figure:${j.rulers[0]}`], j.dynasty), 3)
})

test('stamps of other dynasties and unknown stamps change nothing', () => {
  assert.equal(grade(['dynasty:medes', 'figure:cyrus-ii', 'today', 'figure:nobody'], 'elam'), 0)
})

test('the grand medals follow the medals: Ferdowsi every dynasty read, Cyrus every dynasty at gold', () => {
  const all = dynasties.flatMap((d) => [`dynasty:${d.slug}`])
  const s1 = standings(shelves, new Set(all))
  assert.equal(s1.find((s) => s.medal.id === 'grand-ferdowsi')!.grade, 3)
  assert.equal(s1.find((s) => s.medal.id === 'grand-cyrus')!.grade, 0)
  const almost = standings(shelves, new Set(all.slice(1)))
  const f = almost.find((s) => s.medal.id === 'grand-ferdowsi')!
  assert.deepEqual([f.grade, f.have, f.total], [0, dynasties.length - 1, dynasties.length])
  const full = new Set(shelves.flatMap((s) => [`dynasty:${s.dynasty}`, ...s.rulers.map((r) => `figure:${r}`)]))
  assert.equal(standings(shelves, full).find((s) => s.medal.id === 'grand-cyrus')!.grade, 3)
  assert.equal(earnedGrades(standings(shelves, full)).length, MEDALS.length - 1, 'every medal but Beyhaqi, which reading cannot earn')
  assert.equal(earnedGrades(standings(shelves, full, 1)).length, MEDALS.length)
  assert.deepEqual(earnedGrades(standings(shelves, new Set())), [])
})

test('«نشان بیهقی» follows the accepted proposals, not the stamps: 1, 5, 20', () => {
  const grade = (n: number) => standings(shelves, new Set(), n).find((s) => s.medal.id === 'grand-beyhaqi')!
  assert.deepEqual([0, 1, 5, 20].map((n) => grade(n).grade), [0, 1, 2, 3])
  assert.deepEqual([grade(0).next, grade(0).needed, grade(5).needed, grade(20).next], [1, 1, 20, null])
})

test('the next step is the begun medal that is closest to its next grade', () => {
  assert.equal(nextStep(standings(shelves, new Set())), null)
  const held = new Set(['dynasty:elam', 'dynasty:achaemenids', 'figure:cyrus-ii'])
  const n = nextStep(standings(shelves, held))!
  assert.equal(n.medal.id, 'achaemenids')
  assert.equal(n.next, 2)
})
