import assert from 'node:assert/strict'
import { test } from 'node:test'
import { dynasties } from '../dynasties'
import { HERITAGE } from '../heritage'
import { WOMEN } from '../women'
import { WORDS } from '../words'
import { INSCRIPTIONS } from '../inscriptions'
import { places } from '../places'
import { kingPaths } from '../../lib/publicPaths'
import { SITE_PAGES } from '../../lib/sitePages'
import { metaDescriptionProblem } from '../../lib/persianStyle/meta'
import { DOORS, DOOR_METAS, entryDescription } from './index'

test('every door has a manifest line, entries, and a page that the search knows', () => {
  assert.equal(new Set(DOOR_METAS.map((m) => m.key)).size, DOOR_METAS.length)
  assert.equal(new Set(DOOR_METAS.map((m) => m.path)).size, DOOR_METAS.length)
  const bad: string[] = []
  for (const d of DOORS) {
    assert.match(d.path, /^\/[a-z-]+$/, d.key)
    assert.ok(d.entries.length >= 5, `${d.key}: at least five entries`)
    assert.ok(SITE_PAGES.some((p) => p.fa.path === d.path), `${d.key}: in SITE_PAGES`)
    const problem = metaDescriptionProblem(d.metaDescription)
    if (problem) bad.push(`${d.key} index: ${problem} (${d.metaDescription.length})`)
  }
  assert.deepEqual(bad, [])
})

test('every entry has facts, text, references, working links and a good meta description', () => {
  const dyn = new Set(dynasties.map((x) => `/dynasty/${x.slug}`))
  const kings = new Set(kingPaths())
  const fixed = new Set([
    '/archives', '/cylinder', '/everyday', '/festivals', '/library', '/shahnameh', '/provinces', '/roads', '/coins', '/words', '/women', '/heritage', '/inscriptions', '/atlas', '/timeline', '/explore', '/calendar', '/today', '/event/mashruteh', '/event/28-mordad', '/event/jashn-2500', '/event/dey-1404', '/battle/carrhae', '/passport', '/nuqal',
    ...Object.keys(places).map((s) => `/place/${s}`),
    ...HERITAGE.map((h) => `/heritage/${h.slug}`),
    ...WOMEN.map((w) => `/women/${w.slug}`),
    ...WORDS.map((w) => `/words/${w.slug}`),
    ...INSCRIPTIONS.map((i) => `/inscriptions/${i.slug}`),
    ...DOORS.flatMap((d) => [d.path, ...d.entries.map((e) => `${d.path}/${e.slug}`)]),
  ])
  const bad: string[] = []
  for (const d of DOORS) {
    const slugs = new Set<string>()
    const groups = new Set((d.groups ?? []).map((g) => g.id))
    for (const e of d.entries) {
      const id = `${d.key}/${e.slug}`
      if (!/^[a-z0-9-]+$/.test(e.slug)) bad.push(`${id}: slug`)
      if (slugs.has(e.slug)) bad.push(`${id}: duplicate`)
      slugs.add(e.slug)
      if (!(e.name && e.line && e.text.length >= 1 && e.refs.length >= 1)) bad.push(`${id}: name, line, text, reference`)
      if (groups.size && !(e.group && groups.has(e.group))) bad.push(`${id}: group`)
      for (const l of e.see) {
        if (!(fixed.has(l.href) || kings.has(l.href) || dyn.has(l.href))) bad.push(`${id}: link ${l.href}`)
      }
      const problem = metaDescriptionProblem(entryDescription(e))
      if (problem) bad.push(`${id}: meta ${problem} «${entryDescription(e)}»`)
    }
  }
  assert.deepEqual(bad, [])
})
