import assert from 'node:assert/strict'
import { test } from 'node:test'
import { dynasties } from '../dynasties'
import { HERITAGE } from '../heritage'
import { WORDS } from '../words'
import { WOMEN } from '../women'
import { kingPaths } from '../../lib/publicPaths'
import { metaDescriptionProblem } from '../../lib/persianStyle/meta'
import { periodDescription } from './description'
import { PERIODS } from './index'

test('every period has panels that each carry a source, and links that exist', () => {
  assert.ok(PERIODS.length >= 8)
  assert.equal(new Set(PERIODS.map((p) => p.slug)).size, PERIODS.length)
  const dyn = new Set(dynasties.map((d) => d.slug))
  const kings = new Set(kingPaths())
  const heritage = new Set(HERITAGE.map((h) => `/heritage/${h.slug}`))
  const words = new Set(WORDS.map((w) => `/words/${w.slug}`))
  const women = new Set(WOMEN.map((w) => `/women/${w.slug}`))
  const fixed = new Set(['/archives', '/coins', '/event/mashruteh'])
  for (const p of PERIODS) {
    assert.ok(p.panels.length >= 2, p.slug)
    for (const x of p.panels) assert.ok(x.title && x.text.length > 40 && x.src.length > 5, `${p.slug}: ${x.title}`)
    for (const l of p.see) {
      const ok = fixed.has(l.href) || kings.has(l.href) || heritage.has(l.href) || words.has(l.href) || women.has(l.href) || (l.href.startsWith('/dynasty/') && dyn.has(l.href.slice(9)))
      assert.ok(ok, `${p.slug}: ${l.href}`)
    }
    assert.equal(metaDescriptionProblem(periodDescription(p)), null, `${p.slug}: «${periodDescription(p)}»`)
  }
})
