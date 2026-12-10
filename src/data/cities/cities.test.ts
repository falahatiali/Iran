/* «زادگاه من» data rules: every find is sourced, sits in a known layer and says whether it was verified;
 * poster lines restate a real find of their own layer; nothing is written in Latin digits. */
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { cities, getCity } from '.'
import { CITY_PERIODS, PERIOD_IDS } from './periods'
import { getProvince } from '../provinces'

const isHttpUrl = (u: string) => { try { const x = new URL(u); return x.protocol === 'https:' || x.protocol === 'http:' } catch { return false } }
const LATIN_DIGIT = /[0-9]/

test('city slugs are unique, url-safe, and each city sits in a real province', () => {
  assert.equal(new Set(cities.map((c) => c.slug)).size, cities.length)
  for (const c of cities) {
    assert.match(c.slug, /^[a-z0-9-]+$/)
    assert.ok(getProvince(c.province), `${c.slug}: unknown province ${c.province}`)
    assert.ok(Math.abs(c.coord.lat) <= 90 && Math.abs(c.coord.lon) <= 180)
    assert.ok(c.coord.lat > 24 && c.coord.lat < 40 && c.coord.lon > 44 && c.coord.lon < 64, `${c.slug}: coordinates outside Iran`)
  }
})

test('every find has a known period and type, a verified flag, and at least one source URL', () => {
  for (const c of cities) {
    assert.equal(new Set(c.finds.map((f) => f.id)).size, c.finds.length, `${c.slug}: duplicate find id`)
    for (const f of c.finds) {
      assert.ok(PERIOD_IDS.includes(f.period), `${c.slug}/${f.id}: period ${f.period}`)
      assert.ok(['building', 'person', 'event', 'artefact'].includes(f.type), `${c.slug}/${f.id}: type`)
      assert.equal(typeof f.verified, 'boolean', `${c.slug}/${f.id}: verified`)
      assert.ok(f.sources.length > 0, `${c.slug}/${f.id}: no source`)
      for (const s of f.sources) {
        assert.ok(isHttpUrl(s.url), `${c.slug}/${f.id}: bad source url ${s.url}`)
        assert.ok(s.label.trim().length > 3, `${c.slug}/${f.id}: source without a label`)
      }
      assert.ok(f.summary.length > 40, `${c.slug}/${f.id}: summary too thin`)
    }
  }
})

test('facts, coordinates and open questions carry sources too', () => {
  for (const c of cities) {
    for (const f of c.facts) assert.ok(isHttpUrl(f.source.url), `${c.slug}: fact ${f.label}`)
    assert.ok(isHttpUrl(c.coord.source.url))
    assert.equal(new Set(c.openQuestions.map((q) => q.id)).size, c.openQuestions.length)
    for (const q of c.openQuestions) {
      assert.ok(q.sources.length > 0 && q.sources.every((s) => isHttpUrl(s.url)), `${c.slug}: question ${q.id} unsourced`)
    }
  }
})

test('each poster line restates a verified find of its own layer', () => {
  for (const c of cities) {
    for (const [period, entry] of Object.entries(c.posterLines)) {
      const find = c.finds.find((f) => f.id === entry!.find)
      assert.ok(find, `${c.slug}: poster line for ${period} points at missing find ${entry!.find}`)
      assert.equal(find!.period, period, `${c.slug}: poster line for ${period} points into ${find!.period}`)
      assert.ok(find!.verified, `${c.slug}: poster line for ${period} restates an unverified find`)
      assert.ok(entry!.line.length <= 48, `${c.slug}: poster line for ${period} is too long for one line`)
    }
  }
})

test('Persian text uses Persian digits only', () => {
  for (const c of cities) {
    const texts = [c.name, c.lede, ...c.facts.flatMap((f) => [f.label, f.value]),
      ...c.finds.flatMap((f) => [f.title, f.when, f.summary]), ...c.openQuestions.flatMap((q) => [q.title, q.body]),
      ...Object.values(c.posterLines).map((p) => p!.line)]
    for (const t of texts) assert.ok(!LATIN_DIGIT.test(t), `${c.slug}: Latin digits in «${t.slice(0, 40)}»`)
  }
  for (const p of CITY_PERIODS) assert.ok(!LATIN_DIGIT.test(p.name + p.span), p.id)
})

test('Borazjan: the three Achaemenid palaces and the caravanserai are in, all sourced and verified', () => {
  const b = getCity('borazjan')!
  for (const id of ['charkhab', 'sang-e-siah', 'bardak-e-siah', 'caravanserai']) {
    const f = b.finds.find((x) => x.id === id)
    assert.ok(f && f.verified, id)
  }
  assert.ok(b.openQuestions.some((q) => q.id === 'tamukkan'))
})

test('thousands in city text use the Persian separator «٬» or none, never a Latin comma or the Arabic comma', () => {
  const bad = /[۰-۹][,،][۰-۹]/
  for (const c of cities) {
    const texts = [c.lede, ...c.facts.map((f) => f.value), ...c.finds.flatMap((f) => [f.title, f.when, f.summary]),
      ...c.openQuestions.flatMap((q) => [q.title, q.body]), ...Object.values(c.posterLines).map((p) => p!.line)]
    for (const t of texts) assert.ok(!bad.test(t), `${c.slug}: Latin or Arabic comma between digits in «${t.slice(0, 40)}»`)
  }
})

test('GENERATED_CITY_COUNT on /city matches the generated index', async () => {
  const fs = await import('node:fs')
  const idx = JSON.parse(fs.readFileSync(new URL('./generated/index.json', import.meta.url), 'utf8')) as { cities: unknown[] }
  const src = fs.readFileSync(new URL('../../components/city/CitiesIndex.tsx', import.meta.url), 'utf8')
  assert.ok(src.includes(`const GENERATED_CITY_COUNT = ${idx.cities.length}`), `index has ${idx.cities.length} cities`)
})
