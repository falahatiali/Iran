import assert from 'node:assert/strict'
import test from 'node:test'
import { isCuneiform, isInscriptionalPahlavi } from './wikitext'
import { CURATED, EXCLUDED } from './curation'
import data from './names.json'
import dropped from './dropped.json'
import type { NameEntry } from './types'

/* ── the dataset itself */
const names = data as NameEntry[]

test('dataset: every name has a source, and a meaning, a note, a root or a cuneiform form', () => {
  assert.ok(names.length >= 150, `${names.length} names`)
  for (const e of names) {
    assert.ok(e.sources.length > 0, e.name)
    assert.ok(e.sources.every((s) => s.url.startsWith('https://')), e.name)
    assert.ok(e.meaning || e.meaningNote || e.etymology.length || e.cuneiform, e.name)
    if (e.meaning) assert.ok(e.meaningBasis, `${e.name}: a meaning without the source's words`)
  }
})

test('dataset: slugs and spellings are unique, so every typed name leads to one page', () => {
  const slugs = names.map((e) => e.slug)
  assert.equal(new Set(slugs).size, slugs.length)
  const spellings = names.flatMap((e) => [e.name, ...e.variants])
  assert.equal(new Set(spellings).size, spellings.length, spellings.filter((s, i) => spellings.indexOf(s) !== i).join('، '))
  for (const s of slugs) assert.match(s, /^[a-z0-9]+(-[a-z0-9]+)*$/)
})

test('dataset: ancient forms only in their own script, each with the page that states it', () => {
  for (const e of names) {
    if (e.cuneiform) { assert.ok(isCuneiform(e.cuneiform.text), e.name); assert.match(e.cuneiform.source, /^https:\/\/en\.wiktionary\.org\/wiki\//) }
    if (e.pahlavi) assert.ok(isInscriptionalPahlavi(e.pahlavi.text), e.name)
  }
})

test('dataset: what was left out is listed with a reason, and never also included', () => {
  const included = new Set(names.map((e) => e.name))
  for (const d of dropped as { name: string; reason: string }[]) {
    assert.ok(d.reason.length > 5)
    assert.ok(!included.has(d.name), d.name)
  }
  for (const n of Object.keys(EXCLUDED)) assert.ok(!CURATED.some((c) => c.n === n), `${n} is both curated and excluded`)
})
