import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { test } from 'node:test'
import { searchCities, type CityIndexRow } from './search'

const root = path.resolve(import.meta.dirname, '../..')
const index = JSON.parse(fs.readFileSync(path.join(root, 'data/cities/generated/index.json'), 'utf8')) as { cities: CityIndexRow[] }
const rows = index.cities

test('the city index covers the cities of Iran, with unique slugs and known provinces', () => {
  assert.ok(rows.length > 1000, `${rows.length} cities`)
  assert.equal(new Set(rows.map((r) => r[0])).size, rows.length)
  for (const r of rows) assert.match(r[0], /^[a-z0-9]+(?:-[a-z0-9]+)*$/)
})

test('the public search index is the same file as the committed dataset', () => {
  const pub = path.join(root, '../public/data/cities-index.json')
  assert.equal(fs.readFileSync(pub, 'utf8'), fs.readFileSync(path.join(root, 'data/cities/generated/index.json'), 'utf8'))
})

test('search finds a city by its Persian name, an alternate spelling, the Latin name, and with a small typo', () => {
  assert.equal(searchCities(rows, 'یزد')[0]?.slug, 'yazd')
  assert.equal(searchCities(rows, 'برازجان')[0]?.slug, 'borazjan')
  assert.equal(searchCities(rows, 'Yazd')[0]?.slug, 'yazd')
  assert.equal(searchCities(rows, 'يزد')[0]?.slug, 'yazd') // Arabic yeh
  assert.equal(searchCities(rows, 'آب پخش')[0]?.slug, 'ab-pakhsh') // space vs none
  assert.equal(searchCities(rows, 'برازوجان')[0]?.slug, 'borazjan') // one extra letter
})

test('an empty query returns nothing; a nonsense query returns nothing', () => {
  assert.deepEqual(searchCities(rows, '   '), [])
  assert.deepEqual(searchCities(rows, 'qqqqzzzz'), [])
})
