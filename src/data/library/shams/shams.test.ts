import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { test } from 'node:test'
import {
  FAMOUS_SHAMS, SHAMS_COUNT, SHAMS_INDEX, SHAMS_LETTERS, SHAMS_META, extractRumiBaytGlossary, shamsEntry,
} from '.'
import type { ShamsGhazal } from './types'

const chunksDir = path.resolve(import.meta.dirname, 'text/chunks')

test('Divan-e Shams corpus contains all 3,230 ghazals and 34,661 couplets with meanings', () => {
  assert.equal(SHAMS_INDEX.length, SHAMS_COUNT)
  assert.equal(SHAMS_META.stats.ghazals, SHAMS_COUNT)
  const letterSum = SHAMS_LETTERS.reduce((acc, g) => acc + g.ghazals.length, 0)
  assert.equal(letterSum, SHAMS_COUNT)

  let totalGhazals = 0
  let totalBayts = 0
  for (let c = 1; c <= SHAMS_META.chunks; c++) {
    const file = path.join(chunksDir, `c${String(c).padStart(2, '0')}.json`)
    assert.ok(fs.existsSync(file), `missing chunk c${c}`)
    const bucket = JSON.parse(fs.readFileSync(file, 'utf8')) as Record<string, ShamsGhazal>
    for (const [k, g] of Object.entries(bucket)) {
      assert.equal(String(g.n), k)
      assert.ok(g.bayts.length >= 1, `ghazal ${g.n} should have couplets`)
      for (const b of g.bayts) {
        assert.ok(b.l[0].trim().length > 0, `ghazal ${g.n} empty first hemistich`)
        assert.ok(b.m.text.trim().length > 0, `ghazal ${g.n} empty meaning`)
      }
      totalGhazals++
      totalBayts += g.bayts.length
    }
  }
  assert.equal(totalGhazals, SHAMS_COUNT)
  assert.equal(totalBayts, SHAMS_META.stats.bayts)
  assert.equal(totalBayts, 34661)
})

test('famous Shams ghazals match real index entries and glossary works', () => {
  assert.ok(FAMOUS_SHAMS.length >= 10)
  for (const f of FAMOUS_SHAMS) {
    const entry = shamsEntry(f.n)
    assert.ok(entry, `missing famous Shams ghazal #${f.n}`)
  }
  const gloss = extractRumiBaytGlossary('سماع از بهر جان بی‌قرارست', 'شمس تبریزی خورشید جان ماست')
  assert.ok(gloss.some((g) => g.word === 'سماع'))
  assert.ok(gloss.some((g) => g.word === 'شمس'))
})
