import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { test } from 'node:test'
import {
  FAMOUS_MASNAVI, MASNAVI_DAFTARS, MASNAVI_DAFTARS_COUNT, MASNAVI_INDEX, MASNAVI_META, MASNAVI_SECTIONS_COUNT, extractRumiBaytGlossary, masnaviEntry, masnaviNextRef, masnaviPrevRef,
} from '.'
import type { MasnaviSection } from './types'

const chunksDir = path.resolve(import.meta.dirname, 'text/chunks')

test('Masnavi-ye Ma\'navi corpus contains all 6 Daftars, 972 sections, and 25,637 couplets with meanings', () => {
  assert.equal(MASNAVI_DAFTARS.length, MASNAVI_DAFTARS_COUNT)
  assert.equal(MASNAVI_INDEX.length, MASNAVI_SECTIONS_COUNT)
  assert.equal(MASNAVI_META.stats.sections, MASNAVI_SECTIONS_COUNT)

  let totalSections = 0
  let totalBayts = 0
  const chunkSize = MASNAVI_META.chunkSize

  for (const d of MASNAVI_DAFTARS) {
    let dBayts = 0
    for (let c = 0; c < d.chunks; c++) {
      const file = path.join(chunksDir, `d${d.num}-c${c}.json`)
      assert.ok(fs.existsSync(file), `missing chunk d${d.num}-c${c}.json`)
      const bucket = JSON.parse(fs.readFileSync(file, 'utf8')) as Record<string, MasnaviSection>
      for (const [k, sec] of Object.entries(bucket)) {
        assert.equal(sec.d, d.num)
        assert.equal(String(sec.n), k)
        assert.equal(Math.floor((sec.n - 1) / chunkSize), c)
        assert.ok(sec.bayts.length >= 1, `d${d.num} s${sec.n} should have couplets`)
        for (const b of sec.bayts) {
          assert.ok(b.l[0].trim().length > 0, `d${d.num} s${sec.n} empty first hemistich`)
          assert.ok(b.m.text.trim().length > 0, `d${d.num} s${sec.n} empty meaning`)
        }
        dBayts += sec.bayts.length
        totalSections++
      }
    }
    assert.equal(dBayts, d.bayts)
    totalBayts += dBayts
  }

  assert.equal(totalSections, MASNAVI_SECTIONS_COUNT)
  assert.equal(totalBayts, MASNAVI_META.stats.bayts)
  assert.equal(totalBayts, 25637)
})

test('famous Masnavi stories exist in index and navigation crosses daftar boundaries', () => {
  assert.ok(FAMOUS_MASNAVI.length >= 10)
  for (const f of FAMOUS_MASNAVI) {
    const entry = masnaviEntry(f.d, f.n)
    assert.ok(entry, `missing famous Masnavi d${f.d} s${f.n}`)
  }
  assert.equal(masnaviPrevRef(1, 1), null)
  assert.deepEqual(masnaviPrevRef(2, 1), { d: 1, n: 172 })
  assert.deepEqual(masnaviNextRef(1, 172), { d: 2, n: 1 })
  assert.equal(masnaviNextRef(6, 140), null)

  const ney = extractRumiBaytGlossary('بشنو این نی چون شکایت می‌کند', 'از جدایی‌ها حکایت می‌کند')
  assert.ok(ney.some((g) => g.word === 'نی'))
})
