import assert from 'node:assert/strict'
import { test } from 'node:test'
import { BATTLES, BATTLE_ERAS } from './battles'
import { HISTORICAL_LETTERS, LETTER_ERAS, LETTER_THEMES } from './letters'
import {
  BIRUNI_IBN_SINA_DEBATE,
  DYNASTY_TREES,
  THINKER_EDGES,
  THINKER_NODES,
} from './lineage'
import { dynasties } from './dynasties'
import { WHATS_NEW_ENTRIES, findWhatsNewBySlug } from './whatsNew'

test('whatsNew: all 3 Phase 3 entries are prepended with spotlight=true and unique slugs', () => {
  const slugs = new Set(WHATS_NEW_ENTRIES.map((e) => e.slug))
  assert.equal(slugs.size, WHATS_NEW_ENTRIES.length, 'unique slugs')

  const phase3 = ['battles', 'letters', 'lineage']
  for (const s of phase3) {
    const entry = findWhatsNewBySlug(s)
    assert.ok(entry, `missing whatsNew entry ${s}`)
    assert.equal(entry.spotlight, true)
    assert.equal(entry.jalaliDate, '۲۹ آذر ۱۴۰۵')
    assert.equal(entry.isoDate, '2026-12-20')
    assert.equal(entry.path, `/${s}`)
  }
})

test('battles: 9 landmark battles with 4 tactical phases each, certainty tags, evidence vs analysis, and /battle/carrhae link', () => {
  assert.equal(BATTLES.length, 9)
  assert.ok(BATTLE_ERAS.includes('باستان'))

  const ids = new Set<string>()
  for (const b of BATTLES) {
    assert.ok(!ids.has(b.id), `duplicate battle id ${b.id}`)
    ids.add(b.id)
    assert.equal(b.phases.length, 4, `battle ${b.id} should have 4 phases`)
    assert.ok(b.historicalEvidence.length >= 2, `evidence for ${b.id}`)
    assert.ok(b.tacticalAnalysis.length >= 2, `analysis for ${b.id}`)
    assert.ok(b.sources.length >= 3, `sources for ${b.id}`)
    for (const p of b.phases) {
      assert.ok(p.units.length >= 2, `units in ${p.id}`)
      assert.ok(p.arrows.length >= 1, `arrows in ${p.id}`)
    }
  }

  const carrhae = BATTLES.find((b) => b.id === 'carrhae')
  assert.ok(carrhae, 'missing carrhae')
  assert.equal(carrhae.deepDivePath, '/battle/carrhae')

  const marathon = BATTLES.find((b) => b.id === 'marathon')
  assert.ok(marathon)
  assert.equal(marathon.forceCertainty, 'برآورد مورد اختلاف')

  const qadisiyyah = BATTLES.find((b) => b.id === 'qadisiyyah')
  assert.ok(qadisiyyah)
  assert.equal(qadisiyyah.dateCertainty, 'مورد اختلاف مورخان')
})

test('letters: 8 landmark historical documents with transmission notes, plain summaries, and sources', () => {
  assert.equal(HISTORICAL_LETTERS.length, 8)
  assert.ok(LETTER_ERAS.length >= 5)
  assert.ok(LETTER_THEMES.length >= 5)

  const ids = new Set<string>()
  for (const doc of HISTORICAL_LETTERS) {
    assert.ok(!ids.has(doc.id), `duplicate letter id ${doc.id}`)
    ids.add(doc.id)
    assert.ok(doc.originalLanguage.length > 5)
    assert.ok(doc.preservationNote.length > 20)
    assert.ok(doc.excerptText.length > 60)
    assert.ok(doc.plainSummary.length > 40)
    assert.ok(doc.historicalSignificance.length >= 2)
    assert.ok(doc.modernReading.length >= 1)
    assert.ok(doc.sources.length >= 2)
  }
})

test('lineage: every rulerSlug in DYNASTY_TREES resolves to a real ruler slug in dynasties.ts', () => {
  assert.equal(DYNASTY_TREES.length, 4)

  const allRulerSlugs = new Set(
    dynasties.flatMap((d) => d.rulers.map((r) => r.id)),
  )
  assert.ok(allRulerSlugs.size > 200, 'dynasties ruler slugs loaded')

  for (const tree of DYNASTY_TREES) {
    const nodeIds = new Set(tree.nodes.map((n) => n.id))
    assert.equal(nodeIds.size, tree.nodes.length, `unique node ids in ${tree.id}`)
    for (const node of tree.nodes) {
      assert.ok(
        allRulerSlugs.has(node.rulerSlug),
        `invalid rulerSlug "${node.rulerSlug}" in dynasty tree "${tree.id}"`,
      )
      for (const pid of node.parentIds) {
        assert.ok(nodeIds.has(pid), `missing parentId "${pid}" in ${tree.id}`)
      }
      assert.ok(node.source.length > 4)
    }
  }
})

test('lineage: thinkers network edges reference valid nodes and Biruni-Ibn Sina debate is populated', () => {
  assert.ok(THINKER_NODES.length >= 14)
  assert.ok(THINKER_EDGES.length >= 10)
  assert.equal(BIRUNI_IBN_SINA_DEBATE.length, 4)

  const ids = new Set(THINKER_NODES.map((n) => n.id))
  for (const e of THINKER_EDGES) {
    assert.ok(ids.has(e.from), `invalid edge.from ${e.from}`)
    assert.ok(ids.has(e.to), `invalid edge.to ${e.to}`)
    assert.ok(e.note.length > 10)
  }

  const allowedLibraryPaths = new Set([
    '/shahnameh',
    '/library/khayyam',
    '/library/mantiq-al-tayr',
    '/library/masnavi',
    '/library/saadi',
    '/library/hafez',
  ])
  for (const n of THINKER_NODES) {
    if (n.libraryPath) {
      assert.ok(
        allowedLibraryPaths.has(n.libraryPath),
        `unexpected libraryPath ${n.libraryPath}`,
      )
    }
  }
})
