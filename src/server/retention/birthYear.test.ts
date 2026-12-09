import assert from 'node:assert/strict'
import { test } from 'node:test'
import { THIN_YEAR, yearEvents, yearInHistory } from './birthYear'
import { parseYearQuery, yearPath } from '../../lib/retention/year'

test('every year entry has a source, a page and a link', () => {
  const all = yearEvents()
  assert.ok(all.length > 300)
  for (const e of all) {
    assert.ok(e.sources.length > 0, e.id)
    assert.ok(e.href.startsWith('/') || e.href.startsWith('https://fa.wikipedia.org/wiki/'), e.id)
    assert.ok(e.title.trim(), e.id)
  }
  assert.equal(new Set(all.map((e) => e.id)).size, all.length)
  assert.ok(all.some((e) => e.id.startsWith('wd:')), 'the Wikidata notables\' dated events are in')
})

test('the notables born in the year, placed by their own Solar Hijri date, the most notable first, each cited', () => {
  const y = yearInHistory({ calendar: 'jalali', year: 1357 })
  assert.ok(y.born.length > 0 && y.born.length <= 8)
  for (const p of y.born) {
    assert.ok(p.sources.some((s) => s.url?.startsWith('https://www.wikidata.org/wiki/Q')), p.id)
    assert.ok(p.href.startsWith('https://fa.wikipedia.org/wiki/'), p.id)
  }
})

test('a Solar Hijri year: 1332 holds 28 Mordad, placed by its own date', () => {
  const y = yearInHistory({ calendar: 'jalali', year: 1332 })
  assert.deepEqual(y.gregorian, [1953, 1954])
  assert.ok(y.events.some((e) => e.page.includes('۲۸ مرداد')))
  assert.ok(y.events.every((e) => e.y === 1953 || e.y === 1954))
})

test('a Gregorian year: 1906 holds the Constitutional Revolution and Mozaffar ad-Din Shah reigning', () => {
  const y = yearInHistory({ calendar: 'gregorian', year: 1906 })
  assert.equal(y.jalali, 1285)
  assert.ok(y.events.some((e) => e.href === '/event/mashruteh'))
  assert.ok(y.rulers.some((r) => r.dynastySlug === 'qajars'))
  assert.deepEqual(y.before, [], 'a full year shows no nearest years')
})

test('a thin year shows the nearest years before and after, never invented ones', () => {
  const y = yearInHistory({ calendar: 'gregorian', year: 1890 })
  assert.ok(y.events.length < THIN_YEAR)
  assert.ok(y.before.length > 0 && y.before.every((e) => e.y < 1890))
  assert.ok(y.after.length > 0 && y.after.every((e) => e.y > 1890))
  assert.ok(y.before[0].y >= y.before[y.before.length - 1].y, 'before: the closest first')
})

test('the year input: a range check in each calendar, and the page path', () => {
  assert.deepEqual(parseYearQuery({ y: '1365' }, 1405), { calendar: 'jalali', year: 1365 })
  assert.deepEqual(parseYearQuery({ y: 1986, c: 'g' }, 1405), { calendar: 'gregorian', year: 1986 })
  assert.equal(parseYearQuery({ y: 1406 }, 1405), null)
  assert.equal(parseYearQuery({ y: 1200 }, 1405), null)
  assert.equal(parseYearQuery({ y: '13a5' }, 1405), null)
  assert.equal(parseYearQuery({}, 1405), null)
  assert.equal(yearPath({ calendar: 'jalali', year: 1365 }), '/birthday/year?y=1365')
  assert.equal(yearPath({ calendar: 'gregorian', year: 1986 }), '/birthday/year?y=1986&c=g')
})
