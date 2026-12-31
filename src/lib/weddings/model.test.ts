import assert from 'node:assert/strict'
import { test } from 'node:test'
import { REGIONS, SOURCES, STAGES, region, source, type Source } from '../../data/weddings/weddings'
import { metaDescriptionProblem } from '../persianStyle/meta'
import { allWeddingPaths, byStage, compare, descriptionFor, dataProblems, sharedStages, sourceProblem } from './model'

const get = (slug: string) => region(slug)!

test('the data is sound: every custom has a known source and a locator, every region has customs, no source is bare', () => {
  assert.deepEqual(dataProblems(), [])
  assert.ok(REGIONS.length >= 7)
})
test('web and social sources need a link and the day they were read; written ones need a link', () => {
  const base: Source = { id: 'X', kind: 'web', short: 's', title: 't', author: 'a', year: '', url: 'https://example.org/x' }
  assert.match(sourceProblem(base)!, /without the day/)
  assert.equal(sourceProblem({ ...base, seen: '2026-12-31' }), null)
  assert.match(sourceProblem({ ...base, kind: 'social', seen: '31/12/2026' })!, /without the day/)
  assert.match(sourceProblem({ ...base, kind: 'written', url: 'iranica' })!, /no link/)
  assert.equal(sourceProblem({ ...base, kind: 'written' }), null)
})
test('this release uses only written sources: the other two labels are kept for later, with no custom resting on them', () => {
  for (const r of REGIONS) for (const c of r.customs) assert.equal(source(c.src).kind, 'written')
  assert.ok(SOURCES.every((s) => /iranicaonline\.org\/articles\//.test(s.url)))
})
test('a region is read in the order of a wedding, from the proposal on', () => {
  const order = STAGES.map((s) => s.id)
  for (const r of REGIONS) {
    const ids = byStage(r).map((g) => g.stage.id)
    assert.deepEqual(ids, [...ids].sort((a, b) => order.indexOf(a) - order.indexOf(b)))
    assert.equal(byStage(r).reduce((n, g) => n + g.customs.length, 0), r.customs.length, 'nothing lost in the grouping')
  }
})
test('comparing two regions lists the stages either has and counts those both describe', () => {
  const rows = compare(get('shiraz'), get('gilan'))
  assert.ok(rows.every((r) => r.a.length || r.b.length))
  assert.equal(sharedStages(get('shiraz'), get('gilan')), rows.filter((r) => r.a.length && r.b.length).length)
  assert.ok(sharedStages(get('shiraz'), get('gilan')) >= 5)
  const bal = compare(get('baluchistan'), get('shiraz'))
  assert.equal(bal.find((r) => r.stage.id === 'hejle')!.a.length, 1)
  assert.equal(compare(get('shiraz'), get('shiraz')).every((r) => r.a.length === r.b.length), true)
})
test('every region page has its own path and a whole-sentence description of 120 to 155 characters', () => {
  assert.equal(new Set(allWeddingPaths()).size, REGIONS.length)
  for (const r of REGIONS) assert.equal(metaDescriptionProblem(descriptionFor(r)), null, `${r.slug}: ${descriptionFor(r)}`)
})
