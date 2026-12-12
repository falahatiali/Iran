import assert from 'node:assert/strict'
import { test } from 'node:test'
import { dynasties } from '../dynasties'
import { civilizations } from '../civilizations/repository'
import { places } from '../places'
import { HERITAGE } from '../heritage'
import { kingPaths } from '../../lib/publicPaths'
import { GROUPS, WORDS } from './index'

test('every word has a plain meaning, a group, and links that exist', () => {
  assert.ok(WORDS.length >= 40)
  assert.equal(new Set(WORDS.map((w) => w.slug)).size, WORDS.length)
  assert.equal(new Set(WORDS.map((w) => w.term)).size, WORDS.length)
  const dyn = new Set(dynasties.map((d) => d.slug))
  const kings = new Set(kingPaths())
  const heritage = new Set(HERITAGE.map((h) => `/heritage/${h.slug}`))
  const civ = new Set(civilizations.list().map((c) => `/civilizations/${c.slug}`))
  const fixed = new Set(['/archives', '/cylinder', '/property', '/shahnameh', '/library/hafez', '/event/mashruteh', ...Object.keys(places).map((s) => `/place/${s}`)])
  for (const w of WORDS) {
    assert.match(w.slug, /^[a-zA-Z0-9-]+$/, w.slug)
    assert.ok(GROUPS.some((g) => g.id === w.group), w.slug)
    assert.ok(w.meaning.length > 8 && w.meaning.length < 200, w.slug)
    assert.ok(w.more.length >= 1, w.slug)
    for (const l of w.see) {
      const ok = fixed.has(l.href) || kings.has(l.href) || heritage.has(l.href) || civ.has(l.href) || (l.href.startsWith('/dynasty/') && dyn.has(l.href.slice(9)))
      assert.ok(ok, `${w.slug}: ${l.href}`)
    }
  }
})

test('every word page has a meta description that fits a search result whole', async () => {
  const { wordDescription } = await import('./description')
  const { metaDescriptionProblem } = await import('../../lib/persianStyle/meta')
  const bad = WORDS.filter((w) => metaDescriptionProblem(wordDescription(w)) !== null).map((w) => w.slug)
  assert.deepEqual(bad, [])
})
