import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import { test } from 'node:test'
import { CATALOG } from './catalog'
import { AGES, LISTS, POWER } from './landing'
import { PHOTOS } from './photos'
import { houses } from './repository'
import { houseSources } from './sources'
import type { House } from './types'
import { FUNNELS } from '../../lib/funnels'

const ids = new Set(houseSources.map((s) => s.id))
const pages = async () => (await Promise.all(houses.list().map((h) => houses.get(h.slug)))) as House[]

test('the seven houses load and match the catalog', async () => {
  assert.equal(houses.list().length, 7)
  assert.equal(new Set(CATALOG.map((h) => h.slug)).size, CATALOG.length)
  for (const [i, h] of (await pages()).entries()) {
    assert.ok(h, CATALOG[i].slug)
    assert.equal(h.slug, CATALOG[i].slug)
    assert.equal(h.name, CATALOG[i].name)
    const [lon, lat] = h.coord
    assert.ok(lon > 43.2 && lon < 63.8 && lat > 24.6 && lat < 40.4, `${h.slug} is off the map`)
  }
  assert.equal(await houses.get('stark'), undefined)
  assert.equal(houses.has('stark'), false)
})

test('every claim names a source of the bibliography, on the house pages and on the landing', async () => {
  assert.equal(ids.size, houseSources.length, 'duplicate source id')
  for (const s of houseSources) assert.match(s.url, /^(https?:\/\/|\/)/, s.id)
  const check = (where: string, sources: readonly string[]) => {
    assert.ok(sources.length > 0, `${where}: no source`)
    for (const s of sources) assert.ok(ids.has(s), `${where}: unknown source ${s}`)
  }
  for (const h of await pages()) {
    for (const s of h.sections) check(`${h.slug}/${s.id}`, s.sources)
    for (const f of h.figures) check(`${h.slug}/${f.name}`, f.sources)
    for (const m of h.timeline) check(`${h.slug}/${m.when}`, m.sources)
  }
  for (const b of [...AGES, ...POWER]) check(`landing/${b.id}`, b.sources)
  for (const l of LISTS) check(`landing/${l.who}`, l.sources)
})

test('the layers stay apart: each page has evidence, says what is not known, and keeps our view and today in their own fields', async () => {
  for (const h of await pages()) {
    assert.ok(h.sections.some((s) => s.layer === 'evidence'), h.slug)
    assert.equal(new Set(h.sections.map((s) => s.id)).size, h.sections.length, h.slug)
    assert.ok(h.gaps.length > 0, `${h.slug}: gaps`)
    assert.ok(h.view.length > 0 && h.today.length > 0, h.slug)
    assert.ok(h.description.length >= 120 && h.description.length <= 155, `${h.slug}: description ${h.description.length}`)
  }
  // a house with a thin record must not be dressed up: its seat is not drawn as attested
  for (const h of CATALOG) if (h.evidence === 'thin') assert.notEqual(h.seatNote, 'attested', h.slug)
})

test('every photo ships as a local file, is credited, and section photos exist', async () => {
  const attribution = readFileSync('public/media/houses/ATTRIBUTION.txt', 'utf8')
  for (const h of await pages()) {
    assert.deepEqual(h.photos, PHOTOS[h.slug] ?? [], h.slug)
    assert.ok(h.photos.length > 0, h.slug)
    const pids = new Set(h.photos.map((p) => p.id))
    for (const s of h.sections) if (s.photo) assert.ok(pids.has(s.photo), `${h.slug}: ${s.photo}`)
  }
  for (const p of Object.values(PHOTOS).flat()) {
    assert.match(p.src, /^\/media\/houses\/[\w-]+\.webp$/)
    assert.ok(existsSync('public' + p.src), p.src)
    assert.ok(attribution.includes(p.src.split('/').pop()!), `${p.src} is not in ATTRIBUTION.txt`)
    assert.ok(p.author && p.license && p.page.startsWith('https://commons.wikimedia.org/'), p.src)
  }
})

test('links to other pages of the site are well formed, and the steps have a road', async () => {
  for (const h of await pages()) for (const l of h.see) assert.match(l.href, /^\/[a-z0-9/-]+$/, `${h.slug}: ${l.href}`)
  assert.deepEqual(FUNNELS.houses.path, ['open', 'house', 'read-end'])
})
