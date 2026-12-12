import assert from 'node:assert/strict'
import { test } from 'node:test'
import { dynasties } from '../dynasties'
import { HERITAGE } from '../heritage'
import { WOMEN } from '../women'
import { places } from '../places'
import { kingPaths } from '../../lib/publicPaths'
import { metaDescriptionProblem } from '../../lib/persianStyle/meta'
import { INSCRIPTIONS } from './index'
import { inscriptionDescription } from './description'

test('every inscription has what, where, when, a reference and links that exist', () => {
  assert.ok(INSCRIPTIONS.length >= 8)
  assert.equal(new Set(INSCRIPTIONS.map((i) => i.slug)).size, INSCRIPTIONS.length)
  const dyn = new Set(dynasties.map((d) => d.slug))
  const kings = new Set(kingPaths())
  const heritage = new Set(HERITAGE.map((h) => `/heritage/${h.slug}`))
  const women = new Set(WOMEN.map((w) => `/women/${w.slug}`))
  const fixed = new Set(['/archives', '/cylinder', ...Object.keys(places).map((s) => `/place/${s}`)])
  for (const i of INSCRIPTIONS) {
    assert.match(i.slug, /^[a-z0-9-]+$/, i.slug)
    assert.ok(i.refs.length >= 1 && i.text.length >= 1, i.slug)
    for (const l of i.see) {
      const ok = fixed.has(l.href) || kings.has(l.href) || heritage.has(l.href) || women.has(l.href) || (l.href.startsWith('/dynasty/') && dyn.has(l.href.slice(9)))
      assert.ok(ok, `${i.slug}: ${l.href}`)
    }
    assert.equal(metaDescriptionProblem(inscriptionDescription(i)), null, `${i.slug}: «${inscriptionDescription(i)}»`)
  }
})
