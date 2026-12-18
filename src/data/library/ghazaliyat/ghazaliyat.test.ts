import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { test } from 'node:test'
import {
  FAMOUS_GHAZALS, GHAZALIYAT_COUNT, GHAZALIYAT_META, GHAZAL_INDEX, GHAZAL_LETTERS, analyzeBaytArtistry, extractBaytGlossary, ghazalEntry,
} from '.'
import type { SaadiGhazal } from './types'

const ghazalsDir = path.resolve(import.meta.dirname, 'text/ghazals')

test('Saadi Ghazaliyat corpus contains all 637 ghazals and 6,293 couplets with non-empty meanings', () => {
  assert.equal(GHAZAL_INDEX.length, GHAZALIYAT_COUNT)
  assert.equal(GHAZALIYAT_META.stats.ghazals, GHAZALIYAT_COUNT)
  let totalBayts = 0
  const letterCount = GHAZAL_LETTERS.reduce((acc, g) => acc + g.ghazals.length, 0)
  assert.equal(letterCount, GHAZALIYAT_COUNT)

  for (let n = 1; n <= GHAZALIYAT_COUNT; n++) {
    const file = path.join(ghazalsDir, `${n}.json`)
    assert.ok(fs.existsSync(file), `missing ghazal ${n}.json`)
    const g = JSON.parse(fs.readFileSync(file, 'utf8')) as SaadiGhazal
    assert.equal(g.n, n)
    assert.ok(g.bayts.length >= 2, `ghazal ${n} should have couplets`)
    for (const b of g.bayts) {
      assert.ok(b.l[0].trim().length > 0, `ghazal ${n} empty first hemistich`)
      assert.ok(b.l[1].trim().length > 0, `ghazal ${n} empty second hemistich`)
      assert.ok(b.m.text.trim().length > 0, `ghazal ${n} empty meaning`)
    }
    totalBayts += g.bayts.length
  }
  assert.equal(totalBayts, GHAZALIYAT_META.stats.bayts)
  assert.equal(totalBayts, 6293)
})

test('famous ghazals match their real opening hemistichs in the index', () => {
  assert.ok(FAMOUS_GHAZALS.length >= 20)
  for (const f of FAMOUS_GHAZALS) {
    const entry = ghazalEntry(f.n)
    assert.ok(entry, `missing famous ghazal #${f.n}`)
    assert.equal(entry.first, f.title, `famous ghazal #${f.n} title mismatch`)
  }
})

test('glossary extraction and artistry analysis work cleanly on classical couplets', () => {
  const g1 = JSON.parse(fs.readFileSync(path.join(ghazalsDir, '1.json'), 'utf8')) as SaadiGhazal
  const gloss1 = extractBaytGlossary(g1.bayts[0].l[0], g1.bayts[0].l[1])
  assert.ok(gloss1.some((x) => x.word === 'ایزد' || x.word === 'صانع'))
  const artFirst = analyzeBaytArtistry(g1.bayts[0], 0, g1.bayts.length, g1)
  assert.ok(artFirst.includes('مطلع'))
  const artLast = analyzeBaytArtistry(g1.bayts[g1.bayts.length - 1], g1.bayts.length - 1, g1.bayts.length, g1)
  assert.ok(artLast.includes('سعدی'))
})
