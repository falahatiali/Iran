import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import { test } from 'node:test'
import { dynasties } from '../dynasties'
import { readyStories } from '../shahnameh'
import { dayOfYear, startIn } from './calendar'
import { CATALOG } from './catalog'
import { PHOTOS } from './photos'
import { festivals, staticRepository } from './repository'
import { SOURCES, SOURCE_BY_ID } from './sources'
import type { Cite, Festival } from './types'

const pages = async () => (await Promise.all(festivals.list().map((f) => festivals.get(f.slug)))) as Festival[]

const citesOf = (f: Festival): Cite[] => [
  ...f.ledeCites,
  ...f.name_meaning.cites,
  ...f.sections.flatMap((s) => s.cites),
  ...f.history.flatMap((h) => h.cites),
]

test('every catalog entry has a page that loads and matches it', async () => {
  assert.equal(festivals.list().length, CATALOG.length)
  for (const [i, f] of (await pages()).entries()) {
    const s = CATALOG[i]
    assert.ok(f, s.slug)
    for (const k of ['slug', 'name', 'kind', 'season', 'icon', 'dateLabel'] as const) assert.equal(f[k], s[k], `${s.slug}.${k}`)
  }
  assert.equal(await festivals.get('atlantis'), undefined)
  assert.equal(festivals.has('atlantis'), false)
})

test('the repository lists only pages it can load', () => {
  const repo = staticRepository(CATALOG, { yalda: async () => ({ festival: {} as Festival }) })
  assert.deepEqual(repo.list().map((f) => f.slug), ['yalda'])
})

test('the catalog is in the order of the year, with unique slugs and icons', () => {
  assert.equal(new Set(CATALOG.map((f) => f.slug)).size, CATALOG.length)
  assert.equal(new Set(CATALOG.map((f) => f.icon)).size, CATALOG.length, 'each festival has its own emblem')
  const days = CATALOG.filter((f) => f.date.kind === 'day' || f.date.kind === 'night-before').map((f) => { const j = startIn(f.date, 1405)!; return dayOfYear(j.m, j.d) })
  assert.deepEqual(days, [...days].sort((a, b) => a - b))
  for (const f of CATALOG) {
    assert.match(f.slug, /^[a-z]+(-[a-z]+)*$/)
    assert.match(f.accent, /^#[0-9a-f]{6}$/)
  }
})

test('every claim cites a known source with a locator, and every source is cited', async () => {
  const used = new Set<string>()
  for (const f of await pages()) {
    for (const block of [{ cites: f.ledeCites }, f.name_meaning, ...f.sections, ...f.history]) {
      assert.ok(block.cites.length > 0, `${f.slug}: a block without sources`)
    }
    for (const c of citesOf(f)) {
      assert.ok(SOURCE_BY_ID.has(c.id), `${f.slug}: unknown source ${c.id}`)
      assert.ok(c.at.trim().length > 0, `${f.slug}: ${c.id} without a locator`)
      used.add(c.id)
    }
  }
  assert.equal(SOURCE_BY_ID.size, SOURCES.length, 'duplicate source id')
  for (const s of SOURCES) {
    assert.match(s.url, /^https:\/\//, s.id)
    assert.ok(used.has(s.id), `source ${s.id} is never cited`)
  }
})

test('pages are complete: description length, sections, history, view kept apart', async () => {
  const slugs = new Set(CATALOG.map((f) => f.slug))
  for (const f of await pages()) {
    assert.ok(f.description.length >= 70 && f.description.length <= 160, `${f.slug}: ${f.description.length}`)
    assert.ok(f.lede.length > 0 && f.sections.length > 0 && f.history.length > 0 && f.view.length > 0, f.slug)
    assert.ok(f.facts.length >= 3, f.slug)
    assert.equal(new Set(f.sections.map((s) => s.id)).size, f.sections.length, f.slug)
    for (const r of f.related.festivals) assert.ok(slugs.has(r) && r !== f.slug, `${f.slug} → ${r}`)
    assert.equal(new Set(f.related.festivals).size, f.related.festivals.length, f.slug)
    for (const v of f.verses ?? []) assert.match(v.url, /^https:\/\/ganjoor\.net\//)
  }
})

test('links to the rest of the site point at pages that exist', async () => {
  const kings = new Set(dynasties.flatMap((d) => d.rulers.map((r) => r.id)))
  const dyn = new Set(dynasties.map((d) => d.slug))
  const stories = new Set(readyStories.map((s) => s.slug))
  const ok = (href: string) => {
    const [, kind, slug] = href.split('/')
    if (kind === 'king') return kings.has(slug)
    if (kind === 'dynasty') return dyn.has(slug)
    if (kind === 'shahnameh') return stories.has(slug)
    return false
  }
  for (const f of await pages()) {
    for (const l of [...f.related.links, ...f.history.flatMap((h) => (h.link ? [h.link] : []))]) assert.ok(ok(l.href), `${f.slug}: ${l.href}`)
  }
})

test('every photo ships as a local file, with a free licence, listed in ATTRIBUTION.txt', async () => {
  const attribution = readFileSync('public/media/ATTRIBUTION.txt', 'utf8')
  for (const f of await pages()) {
    assert.deepEqual(f.photos, PHOTOS[f.slug] ?? [], f.slug)
    const ids = new Set(f.photos.map((p) => p.id))
    for (const s of f.sections) if (s.photo) assert.ok(ids.has(s.photo), `${f.slug}: ${s.photo}`)
    for (const p of f.photos) {
      assert.match(p.src, new RegExp(`^/media/festivals/${f.slug}/[\\w-]+\\.webp$`))
      assert.ok(existsSync(`public${p.src}`), p.src)
      assert.ok(existsSync(`public${p.src.replace(/\.webp$/, '-640.webp')}`), p.src)
      assert.ok(attribution.includes(p.src.replace('/media/', '')), p.src)
      assert.ok(/^(CC|Public domain)/.test(p.license), `${p.src}: ${p.license}`)
      assert.match(p.page, /^https:\/\/commons\.wikimedia\.org\/wiki\/File:/)
      assert.ok(p.ratio > 0.3 && p.ratio < 4, p.src)
    }
  }
})
