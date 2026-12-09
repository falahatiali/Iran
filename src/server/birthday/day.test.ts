import assert from 'node:assert/strict'
import { test } from 'node:test'
import { CATALOG } from '../../data/festivals/catalog'
import { fromKey, keyOf, resolveBirthday, daysIn } from '../../lib/birthday/date'
import { allDayEntries } from '../daily/onThisDay'
import { birthdayDay, birthYear, festivalAfter, festivalsOn, monthFeast, MONTH_FEASTS, NO_REIGN_CARD } from './day'

const today = { y: 1405, m: 9, d: 16 }

test('every month has its own feast, and it falls in that month', () => {
  for (let m = 1; m <= 12; m++) {
    const f = monthFeast(m)!
    assert.equal(f.slug, MONTH_FEASTS[m - 1])
    assert.equal(f.date.kind === 'day' && f.date.month, m, f.slug)
  }
})

test('a festival day finds its festival; the next one is strictly later', () => {
  assert.deepEqual(festivalsOn({ m: 11, d: 10 }, 1405).map((f) => f.slug), ['sadeh'])
  assert.deepEqual(festivalsOn({ m: 9, d: 30 }, 1405).map((f) => f.slug), ['yalda'])
  assert.deepEqual(festivalsOn({ m: 1, d: 1 }, 1405).map((f) => f.slug), ['nowruz'])
  assert.deepEqual(festivalsOn({ m: 2, d: 20 }, 1405), [])
  const after = festivalAfter({ y: 1405, m: 11, d: 10 })!
  assert.equal(after.festival.slug, 'abrizgan')
  assert.equal(after.days, 20)
})

test('a birthday reads only sourced entries, the month meaning with its citations, and no invented text', async () => {
  const day = await birthdayDay(fromKey('07-16', today)!, today)
  assert.equal(day.labels.jalali, '۱۶ مهر')
  assert.deepEqual(day.festivals.map((f) => f.slug), ['mehregan'])
  assert.equal(day.month!.feast.slug, 'mehregan')
  assert.ok(day.month!.meaning.length > 40)
  assert.ok(day.month!.sources.length > 0 && day.month!.sources.every((s) => s.title && s.at))
  for (const e of day.history.entries) assert.ok(e.sources.length > 0, e.id)
  assert.equal(day.year, null)
})

test('with a year: who reigned then, never the cards this page leaves out', async () => {
  const day = await birthdayDay(resolveBirthday({ calendar: 'jalali', y: 1340, m: 5, d: 1 }, today)!, today)
  assert.equal(day.year!.gregorian, 1961)
  assert.ok(day.year!.rulers.some((r) => r.id === 'mohammad-reza-shah'))
  assert.ok(day.year!.sources.length > 0)
  for (const y of [1980, 2000, 2025]) assert.ok(birthYear(y, y - 621).rulers.every((r) => !NO_REIGN_CARD.has(r.dynastySlug)))
})

test('coverage: every day of the Solar Hijri year shows something real, exact or nearest', async () => {
  let exact = 0
  let withFestival = 0
  const exactDays = new Set(allDayEntries().map((e) => `${e.m}-${e.d}`))
  for (let m = 1; m <= 12; m++) for (let d = 1; d <= daysIn('jalali', m); d++) {
    const b = fromKey(keyOf({ m, d }), today)!
    if (exactDays.has(`${b.gregorian.m}-${b.gregorian.d}`)) exact++
    if (festivalsOn({ m, d }, today.y).length) withFestival++
    const day = await birthdayDay(b, today)
    assert.ok(day.history.entries.length > 0 || day.festivals.length > 0, keyOf({ m, d }))
    assert.ok(day.month && day.nextFestival, keyOf({ m, d }))
  }
  assert.ok(exact >= 100, `exact days: ${exact}`)
  assert.ok(withFestival >= CATALOG.filter((f) => f.date.kind === 'day').length - 1)
})

test('a share card for each of the 366 days, with real text only', async () => {
  const { birthdayCards } = await import('./og')
  const cards = birthdayCards(today)
  assert.equal(cards.length, 366)
  assert.equal(new Set(cards.map((c) => c.id)).size, 366)
  const sadeh = cards.find((c) => c.id === '11-10')!
  assert.match(sadeh.sub!, /سده/)
  for (const c of cards) assert.ok(c.title && c.sub && c.kicker, c.id)
})

test('every day of the year has notables of its own (Wikidata), cited, the groups capped', async () => {
  for (let m = 1; m <= 12; m++) for (let d = 1; d <= daysIn('jalali', m); d++) {
    const day = await birthdayDay(fromKey(keyOf({ m, d }), today)!, today)
    const shown = [...day.notables.events, ...day.notables.births, ...day.notables.deaths]
    assert.ok(shown.length > 0, `${m}-${d}`)
    assert.ok(shown.length <= day.notables.total)
    assert.ok(shown.every((n) => n.sources.length === 2 && n.href.startsWith('https://fa.wikipedia.org/wiki/')))
  }
})
