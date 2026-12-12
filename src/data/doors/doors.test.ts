import assert from 'node:assert/strict'
import { test } from 'node:test'
import { SITE_PAGES } from '../../lib/sitePages'
import { metaDescriptionProblem } from '../../lib/persianStyle/meta'
import { DOORS, DOOR_METAS, entryDescription } from './index'
import { knownPaths } from './links'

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
  const known = knownPaths()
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
        if (!known.has(l.href)) bad.push(`${id}: link ${l.href}`)
      }
      const problem = metaDescriptionProblem(entryDescription(e))
      if (problem) bad.push(`${id}: meta ${problem} «${entryDescription(e)}»`)
    }
  }
  assert.deepEqual(bad, [])
})
