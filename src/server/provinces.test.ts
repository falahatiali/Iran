import { test } from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { PROVINCE_SLUGS } from '../data/dey1404'
import { getProvince, provinces, wikiUrl } from '../data/provinces'
import { allProvinceViews, mentions, provinceLinks, THIN_BELOW } from './provinces'
import { publicPaths } from '../lib/publicPaths'

test('all 31 provinces, with the Dey memorial names and slugs', () => {
  assert.equal(provinces.length, 31)
  assert.deepEqual(new Set(provinces.map((p) => p.slug)), new Set(Object.values(PROVINCE_SLUGS)))
  for (const p of provinces) assert.equal(PROVINCE_SLUGS[p.name], p.slug)
})

test('every figure is plausible and every province cites a pinned Wikipedia revision', () => {
  const total = provinces.reduce((n, p) => n + p.population, 0)
  assert.equal(total, 79926270, '1395 census total of Iran') // Statistical Centre of Iran: 79,926,270
  for (const p of provinces) {
    assert.ok(p.capital && p.area > 1000 && p.counties > 0, p.slug)
    assert.match(wikiUrl(p), /^https:\/\/en\.wikipedia\.org\/w\/index\.php\?title=.+&oldid=\d+$/)
  }
})

test('mentions matches whole Persian words only', () => {
  assert.ok(mentions('پایتخت: شوش، انشان', ['شوش']))
  assert.ok(!mentions('شوشتر', ['شوش']))
  assert.ok(!mentions('یزدگرد سوم', ['یزد']))
  assert.ok(!mentions('کرمانشاهان', ['کرمان']))
  assert.ok(mentions('(کرمان)', ['کرمان']))
})

test('links come from site data: Fars has the Achaemenid capitals, Kermanshah has Bisotun', () => {
  const fars = provinceLinks(getProvince('fars')!)
  assert.ok(fars.dynasties.some((d) => d.slug === 'achaemenids'))
  assert.ok(fars.events.length > 0)
  const ker = provinceLinks(getProvince('kermanshah')!)
  assert.ok(ker.places.some((x) => x.slug === 'bisotun'))
  assert.equal(provinceLinks(getProvince('tehran')!).dey?.href, '/event/dey-1404/tehran')
})

test('ambiguous names stay out: Ilam province never links to ancient Elam', () => {
  const ilam = provinceLinks(getProvince('ilam')!)
  assert.equal(ilam.dynasties.length + ilam.events.length, 0)
})

test('thin pages are listed in docs/ROADMAP.md and kept out of the sitemap', () => {
  const roadmap = fs.readFileSync(path.resolve(import.meta.dirname, '../../docs/ROADMAP.md'), 'utf8')
  const block = roadmap.slice(roadmap.indexOf('<!-- thin-provinces:start -->'), roadmap.indexOf('<!-- thin-provinces:end -->'))
  const listed = new Set([...block.matchAll(/\(`([a-z-]+)`\)/g)].map((m) => m[1]))
  const views = allProvinceViews()
  const thin = new Set(views.filter((v) => v.thin).map((v) => v.province.slug))
  assert.deepEqual(listed, thin, 'update the thin-provinces list in docs/ROADMAP.md')
  const paths = new Set(publicPaths())
  for (const v of views) assert.equal(paths.has(`/province/${v.province.slug}`), !v.thin, v.province.slug)
  for (const v of views) {
    const n = v.links.dynasties.length + v.links.events.length + v.links.places.length
    assert.equal(v.thin, n < THIN_BELOW)
  }
})
