/* Every verse of the greeting cards against the texts it was taken from: one differing letter fails. */
import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { VERSES, versesFor } from './verses'

const read = (p: string) => JSON.parse(fs.readFileSync(path.resolve('src/data', p), 'utf8'))

test('each verse is letter for letter the text the site holds', () => {
  for (const v of VERSES) {
    if ('ghazal' in v.ref) {
      const g = read(`library/hafez/text/ghazals/${v.ref.ghazal}.json`) as { bayts: { l: string[] }[] }
      assert.deepEqual([...v.lines], g.bayts[v.ref.bayt - 1].l, v.id)
      assert.equal(v.href, `/library/hafez/ghazal/${v.ref.ghazal}`)
    } else if ('story' in v.ref) {
      const { poem, couplet } = v.ref
      const s = read(`shahnameh/poems/${v.ref.story}.json`) as { poems: { ganjoorId: number; url: string; couplets: { n: number; a: string; b: string }[] }[] }
      const p = s.poems.find((x) => x.ganjoorId === poem)
      const c = p?.couplets.find((x) => x.n === couplet)
      assert.ok(p && c, v.id)
      assert.deepEqual([...v.lines], [c.a, c.b], v.id)
      assert.equal(v.source, p.url)
    } else {
      const k = read('library/khayyam/text/foroughi.json') as { quatrains: { n: number; lines: string[]; ganjoor: string }[] }
      const { quatrain } = v.ref
      const q = k.quatrains.find((x) => x.n === quatrain)
      assert.ok(q, v.id)
      assert.deepEqual([...v.lines], q.lines, v.id)
    }
  }
})

test('ids are unique and each occasion has a real choice', () => {
  assert.equal(new Set(VERSES.map((v) => v.id)).size, VERSES.length)
  for (const v of VERSES) assert.match(v.id, /^[a-z]+(?:-\d+){1,2}$/)
  assert.ok(versesFor('yalda').length >= 8)
  assert.ok(versesFor('nowruz').length >= 8)
})
