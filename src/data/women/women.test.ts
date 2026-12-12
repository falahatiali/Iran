import assert from 'node:assert/strict'
import { test } from 'node:test'
import { dynasties } from '../dynasties'
import { kingPaths } from '../../lib/publicPaths'
import { metaDescriptionProblem } from '../../lib/persianStyle/meta'
import { womanDescription } from './description'
import { WOMAN_GROUPS, WOMEN } from './index'

test('every woman has her words, sources and links that exist', () => {
  assert.ok(WOMEN.length >= 15)
  assert.equal(new Set(WOMEN.map((w) => w.slug)).size, WOMEN.length)
  const dyn = new Set(dynasties.map((d) => d.slug))
  const kings = new Set(kingPaths())
  const fixed = new Set(['/archives', '/library', '/library/hafez'])
  for (const w of WOMEN) {
    assert.match(w.slug, /^[a-z0-9-]+$/, w.slug)
    assert.ok(WOMAN_GROUPS.some((g) => g.id === w.group), w.slug)
    assert.ok(w.text.length >= 1 && w.text.every((t) => t.length > 30), w.slug)
    assert.ok(w.sources.length >= 1, `${w.slug}: no source`)
    for (const s of w.sources) if (s.url) assert.match(s.url, /^https:\/\//)
    for (const l of w.see) {
      const ok = fixed.has(l.href) || kings.has(l.href) || (l.href.startsWith('/dynasty/') && dyn.has(l.href.slice(9)))
      assert.ok(ok, `${w.slug}: ${l.href}`)
    }
  }
})

test('the rulers among them carry the years the site itself has', () => {
  const rulers = new Map(dynasties.flatMap((d) => d.rulers.map((r) => [r.id, r])))
  for (const id of ['boran', 'azarmidokht', 'qutlugh-terken', 'abesh-khatun', 'padishah-khatun']) {
    const r = rulers.get(id)!
    const w = WOMEN.find((x) => x.slug === id)!
    const years = w.years.replace(/[۰-۹]/g, (c) => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(c)))
    assert.ok(years.includes(String(r.start)) && years.includes(String(r.end)), `${id}: ${w.years} vs ${r.start}–${r.end}`)
  }
})

test('every page has a meta description that fits a search result whole', () => {
  for (const w of WOMEN) assert.equal(metaDescriptionProblem(womanDescription(w)), null, `${w.slug}: «${womanDescription(w)}»`)
})
