import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { test } from 'node:test'
import {
  FAMOUS_KHAMSEH,
  KHAMSEH_BOOKS,
  KHAMSEH_BOOK_SECTION_COUNTS,
  KHAMSEH_INDEX,
  KHAMSEH_META,
  KHAMSEH_SECTIONS_COUNT,
  extractKhamsehBaytGlossary,
  isValidKhamsehRef,
  khamsehEntry,
  khamsehNextRef,
  khamsehPrevRef,
  khamsehSectionPaths,
} from '.'
import type { KhamsehSection } from './types'

const CHUNKS_DIR = path.resolve(import.meta.dirname, 'text/chunks')

test('Khamseh of Nezami has all 5 Ganj (6 parts), 378 sections, and 27,792 couplets', () => {
  assert.equal(KHAMSEH_BOOKS.length, 6)
  assert.equal(KHAMSEH_INDEX.length, KHAMSEH_SECTIONS_COUNT)
  assert.equal(khamsehSectionPaths().length, KHAMSEH_SECTIONS_COUNT)
  assert.equal(KHAMSEH_META.sections, KHAMSEH_SECTIONS_COUNT)
  assert.equal(KHAMSEH_META.bayts, 27792)

  let loadedSections = 0
  let loadedBayts = 0
  for (let g = 1; g <= 6; g++) {
    const expected = KHAMSEH_BOOK_SECTION_COUNTS[g - 1]
    assert.equal(KHAMSEH_BOOKS[g - 1].sections, expected)
    const chunks = Math.ceil(expected / 20)
    for (let c = 0; c < chunks; c++) {
      const file = path.join(CHUNKS_DIR, `g${g}-c${c}.json`)
      assert.ok(fs.existsSync(file), `missing chunk ${file}`)
      const bucket = JSON.parse(fs.readFileSync(file, 'utf8')) as Record<string, KhamsehSection>
      for (const sec of Object.values(bucket)) {
        assert.equal(sec.g, g)
        assert.ok(sec.bayts.length > 0, `empty section g${g} n${sec.n}`)
        assert.ok(sec.bayts[0].l[0].trim().length > 0, `empty first hemistich g${g} n${sec.n}`)
        loadedSections += 1
        loadedBayts += sec.bayts.length
      }
    }
  }
  assert.equal(loadedSections, KHAMSEH_SECTIONS_COUNT)
  assert.equal(loadedBayts, KHAMSEH_META.bayts)
})

test('Khamseh navigation, refs, famous passages, and Nezami glossary work', () => {
  assert.equal(isValidKhamsehRef(1, 1), true)
  assert.equal(isValidKhamsehRef(6, 50), true)
  assert.equal(isValidKhamsehRef(0, 1), false)
  assert.equal(isValidKhamsehRef(7, 1), false)
  assert.equal(isValidKhamsehRef(1, 61), false)

  for (const f of FAMOUS_KHAMSEH) {
    const entry = khamsehEntry(f.g, f.n)
    assert.ok(entry, `missing famous Khamseh g${f.g} s${f.n}`)
  }
  assert.equal(khamsehPrevRef(1, 1), null)
  assert.deepEqual(khamsehPrevRef(2, 1), { g: 1, n: 60 })
  assert.deepEqual(khamsehNextRef(1, 60), { g: 2, n: 1 })
  assert.equal(khamsehNextRef(6, 50), null)

  const opening = extractKhamsehBaytGlossary('بسم‌الله الرحمن الرحیم', 'هست کلید در گنج حکیم')
  assert.ok(opening.some((g) => g.word === 'گنج'))
})
