import assert from 'node:assert/strict'
import { test } from 'node:test'
import type { City } from '../../data/cities/types'
import { getCity } from '../../data/cities'
import { citySources, digLayers, silentLayers, underfootLine, yearsUnderfoot } from './dig'

const S = { label: 'منبع آزمایشی', url: 'https://example.org/s' } as const
const base: City = {
  slug: 't', name: 'آزمون', latin: 'Test', province: 'bushehr', lede: 'آزمون', facts: [], coord: { lat: 29, lon: 51, source: S },
  finds: [], posterLines: {}, openQuestions: [], skyline: 'palms-caravanserai',
}
const find = (id: string, period: City['finds'][number]['period'], verified = true): City['finds'][number] =>
  ({ id, period, type: 'event', title: id, when: 'امروز', summary: 'آزمون', sources: [S], verified })

test('the dig goes from the surface down and keeps empty core layers as silent ones', () => {
  const c = { ...base, finds: [find('a', 'achaemenid'), find('b', 'today'), find('c', 'zand')] }
  const ids = digLayers(c).map((l) => l.period.id)
  assert.deepEqual(ids, ['today', 'qajar', 'zand', 'safavid', 'early-islamic', 'sasanian', 'achaemenid', 'prehistoric'])
  // pahlavi is not a core layer: without finds it is left out; zand has a find so it shows
  assert.deepEqual(silentLayers(c).map((p) => p.id), ['qajar', 'safavid', 'early-islamic', 'sasanian', 'prehistoric'])
})

test('years under foot are a floor from the end of the oldest verified layer, in whole hundreds', () => {
  assert.equal(yearsUnderfoot({ ...base, finds: [find('a', 'achaemenid')] }, 2026), 2300) // 2026 + 330 - 1 = 2355
  assert.equal(yearsUnderfoot({ ...base, finds: [find('a', 'achaemenid', false), find('b', 'qajar')] }, 2026), 100)
  assert.equal(yearsUnderfoot({ ...base, finds: [find('a', 'today')] }, 2026), null)
  assert.equal(underfootLine(2300), 'بیش از ۲۳۰۰ سال تاریخ زیر پای من')
  assert.equal(underfootLine(null), 'تاریخ زیر پای من')
})

test('Borazjan lists each source once', () => {
  const b = getCity('borazjan')!
  const urls = citySources(b).map((s) => s.url)
  assert.equal(new Set(urls).size, urls.length)
  assert.ok(urls.includes('https://www.iranicaonline.org/articles/borazjan-town-sahrestan-fars/'))
})
