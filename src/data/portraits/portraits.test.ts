import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { test } from 'node:test'
import { isFree, plainText } from './licence'
import { PORTRAITS } from './index'

const dir = path.resolve(import.meta.dirname, '../../../public/portraits')

test('only CC0, public domain, CC BY and CC BY-SA count as free', () => {
  for (const l of ['CC0', 'CC0 1.0', 'Public domain', 'PD-old-70', 'CC BY 2.0', 'CC BY-SA 4.0', 'CC BY-SA 3.0']) assert.ok(isFree(l), l)
  for (const l of ['CC BY-NC 2.0', 'CC BY-ND 4.0', 'CC BY-NC-SA 3.0', 'GFDL', 'GFDL 1.2 or later', 'Fair use', 'Non-free', 'All rights reserved', '']) assert.ok(!isFree(l), l)
})

test('Commons credits are read as plain words', () => {
  assert.equal(plainText('<a href="//x">Jane &amp; Co</a><br/> (own work)'), 'Jane & Co (own work)')
})

test('every portrait kept has its file, a free licence, an author and its Commons page; the thumbnails stay light', () => {
  const ids = Object.keys(PORTRAITS)
  assert.ok(ids.length > 500, `${ids.length} portraits`)
  let bytes = 0
  for (const q of ids) {
    const p = PORTRAITS[q]
    assert.match(q, /^Q\d+$/)
    assert.ok(isFree(p.licence), `${q}: ${p.licence}`)
    assert.ok(p.author.trim(), q)
    assert.match(p.source, /^https:\/\/commons\.wikimedia\.org\/wiki\/File:/, q)
    const size = fs.statSync(path.join(dir, `${q}.webp`)).size
    assert.ok(size > 500 && size < 14_000, `${q}: ${size} bytes`)
    bytes += size
  }
  assert.ok(bytes / ids.length < 7_000, `average ${Math.round(bytes / ids.length)} bytes`)
  // no thumbnail without a credit
  for (const f of fs.readdirSync(dir).filter((x) => x.endsWith('.webp'))) assert.ok(PORTRAITS[f.replace('.webp', '')], `${f} has no credit`)
  // and the credits file lists them all
  const credits = fs.readFileSync(path.join(dir, 'CREDITS.txt'), 'utf8')
  for (const q of ids) assert.ok(credits.includes(`${q}.webp`), q)
})
