import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { test } from 'node:test'
import { check } from '../../lib/khat/model'
import { LEAF, LINES, verseOf } from './lines'

const root = path.resolve(import.meta.dirname, '../../..')
const ghazal = (n: number) => JSON.parse(fs.readFileSync(path.join(root, `src/data/library/hafez/text/ghazals/${n}.json`), 'utf8'))

test('every line points at a verse of the site\'s own Divan, and ids are unique', () => {
  assert.equal(new Set(LINES.map((l) => l.id)).size, LINES.length)
  assert.ok(LINES.length >= 14)
  for (const l of LINES) assert.ok(verseOf(ghazal(l.ghazal), l), `${l.id} has no verse`)
  // two lines never point at the same hemistich
  assert.equal(new Set(LINES.map((l) => `${l.ghazal}.${l.bayt}.${l.mesra}`)).size, LINES.length)
})
test('every line has a light image, and the order is easy first', () => {
  for (const l of LINES) {
    const f = path.join(root, 'public/media/khat-khan', `${l.id}.webp`)
    assert.ok(fs.existsSync(f), `${l.id}: no image`)
    assert.ok(fs.statSync(f).size < 40 * 1024, `${l.id}: image over 40 KB`)
    assert.equal(l.box.length, 4)
  }
  const levels = LINES.map((l) => l.level)
  assert.deepEqual(levels, [...levels].sort())
})
test('the checker accepts the corpus verse itself for every line', () => {
  for (const l of LINES) { const v = verseOf(ghazal(l.ghazal), l)!; assert.equal(check(v, v).verdict, 'exact') }
})
test('the leaf names its library, shelfmark, licence and the page of its licence', () => {
  assert.ok(LEAF.shelfmark && LEAF.library && LEAF.licence)
  assert.match(LEAF.licenceUrl, /^https:\/\/commons\.wikimedia\.org\//)
  assert.match(LEAF.sourceUrl, /^https:\/\/archive\.org\//)
})
