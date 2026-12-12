import assert from 'node:assert/strict'
import { test } from 'node:test'
import { dynasties } from '../dynasties'
import { civilizations } from '../civilizations/repository'
import { places } from '../places'
import { kingPaths } from '../../lib/publicPaths'
import { ERA_ORDER, HERITAGE, heritageOrdered } from './index'

test('Iran has thirty properties on UNESCO\'s list, each once, with its id and year', () => {
  assert.equal(HERITAGE.length, 30)
  assert.equal(new Set(HERITAGE.map((h) => h.slug)).size, 30)
  assert.equal(new Set(HERITAGE.map((h) => h.id)).size, 30)
  assert.equal(HERITAGE.filter((h) => h.kind === 'natural').length, 2)
  for (const h of HERITAGE) {
    assert.ok(h.inscribed >= 1979 && h.inscribed <= 2026, h.slug)
    assert.ok(h.text.length >= 1 && h.text.every((t) => t.length > 40), h.slug)
    assert.match(h.slug, /^[a-z0-9-]+$/)
    assert.ok(ERA_ORDER.some((e) => e.id === h.era), h.slug)
  }
  assert.equal(heritageOrdered().length, 30)
})

test('every link of an entry leads to a real page of the site', () => {
  const dyn = new Set(dynasties.map((d) => d.slug))
  const kings = new Set(kingPaths())
  const civ = new Set(civilizations.list().map((c) => `/civilizations/${c.slug}`))
  const fixed = new Set(['/', '/civilizations', '/archives', '/cylinder', '/property', ...Object.keys(places).map((s) => `/place/${s}`)])
  for (const h of HERITAGE) for (const l of h.see) {
    const ok = fixed.has(l.href) || kings.has(l.href) || civ.has(l.href) || (l.href.startsWith('/dynasty/') && dyn.has(l.href.slice(9)))
    assert.ok(ok, `${h.slug}: ${l.href}`)
  }
})

test('every page has a meta description that fits a search result whole', async () => {
  const { heritageDescription } = await import('./description')
  const { metaDescriptionProblem } = await import('../../lib/persianStyle/meta')
  for (const h of HERITAGE) assert.equal(metaDescriptionProblem(heritageDescription(h)), null, `${h.slug}: «${heritageDescription(h)}»`)
})
