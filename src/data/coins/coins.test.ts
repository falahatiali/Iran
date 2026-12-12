import assert from 'node:assert/strict'
import { test } from 'node:test'
import { dynasties } from '../dynasties'
import { WORDS } from '../words'
import { kingPaths } from '../../lib/publicPaths'
import { COINS } from './index'

test('every coin has a metal, a period, a shape in words, and links that exist', () => {
  assert.ok(COINS.length >= 8)
  assert.equal(new Set(COINS.map((c) => c.slug)).size, COINS.length)
  const dyn = new Set(dynasties.map((d) => d.slug))
  const kings = new Set(kingPaths())
  const words = new Set(WORDS.map((w) => `/words/${w.slug}`))
  for (const c of COINS) {
    assert.ok(c.metal && c.period && c.shows && c.text.length >= 1, c.slug)
    for (const l of c.see) assert.ok(kings.has(l.href) || words.has(l.href) || (l.href.startsWith('/dynasty/') && dyn.has(l.href.slice(9))), `${c.slug}: ${l.href}`)
  }
})
