import assert from 'node:assert/strict'
import test from 'node:test'
import { ANCIENT_DAYS, ANCIENT_DAY_SOURCES } from '../../data/calendar/ancientDays'
import { CATALOG } from '../../data/festivals/catalog'
import { MONTH_FEASTS } from '../../server/birthday/day'
import { ancientDay, feastDays, roozOf } from './ancientDay'

test('thirty day names, in order, each with a meaning; the sources are real links', () => {
  assert.equal(ANCIENT_DAYS.length, 30)
  ANCIENT_DAYS.forEach((d, i) => {
    assert.equal(d.n, i + 1)
    assert.ok(d.name && d.meaning && d.avestan, `day ${d.n}`)
  })
  assert.equal(new Set(ANCIENT_DAYS.map((d) => d.name)).size, 30)
  for (const s of ANCIENT_DAY_SOURCES) assert.match(s.url, /^https:\/\/(www\.iranicaonline\.org|en\.wikipedia\.org)\//)
})

test('the mapping: day n carries the n-th name; the month\'s own name is its feast (10 Aban, 16 Mehr, 13 Tir)', () => {
  assert.deepEqual(ancientDay(8, 10), { named: true, n: 10, name: 'آبان', meaning: 'آب‌ها', avestan: 'Āpō', rooz: 'آبان‌روز', feast: true })
  const mehr = ancientDay(7, 16)
  assert.ok(mehr.named && mehr.feast && mehr.name === 'مهر')
  const tir = ancientDay(4, 13)
  assert.ok(tir.named && tir.feast)
  const notFeast = ancientDay(8, 16)
  assert.ok(notFeast.named && !notFeast.feast && notFeast.name === 'مهر')
  assert.deepEqual(feastDays(10), [1, 8, 15, 23])
})

test('a 31st has no name: the ancient months had thirty days; 30 Esfand is Anaram', () => {
  for (let m = 1; m <= 6; m++) assert.deepEqual(ancientDay(m, 31), { named: false, n: 31 })
  const last = ancientDay(12, 30)
  assert.ok(last.named && last.name === 'انارام')
})

test('every month\'s feast day here is the day the festival pages give for that month\'s feast', () => {
  for (let m = 1; m <= 12; m++) {
    const fest = CATALOG.find((f) => f.slug === MONTH_FEASTS[m - 1])
    assert.ok(fest && fest.date.kind === 'day', MONTH_FEASTS[m - 1])
    if (fest.date.kind !== 'day') continue
    assert.equal(fest.date.month, m)
    assert.ok(feastDays(m).includes(fest.date.day), `${fest.slug}: ${fest.date.day} not in ${feastDays(m)}`)
  }
})

test('«روز» joins with a ZWNJ only after a joining letter', () => {
  assert.equal(roozOf('آبان'), 'آبان\u200cروز')
  assert.equal(roozOf('آذر'), 'آذرروز')
  assert.equal(roozOf('ماه'), 'ماه\u200cروز')
  assert.equal(roozOf('باد'), 'بادروز')
})
