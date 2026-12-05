import assert from 'node:assert/strict'
import { test } from 'node:test'
import { CATALOG } from './catalog'
import { gregorianLabel, tehranToday, upcoming, yearFraction } from './upcoming'

test('upcoming orders the dated festivals by days left, today counting as zero', () => {
  const list = upcoming(CATALOG, { y: 1405, m: 9, d: 30 })
  assert.equal(list[0].festival.slug, 'yalda')
  assert.equal(list[0].days, 0)
  assert.equal(list[1].festival.slug, 'deygan')
  assert.equal(list[1].days, 1)
  assert.ok(!list.some((o) => o.festival.slug === 'gahanbar'), 'no single date, no countdown')
  for (let i = 1; i < list.length; i++) assert.ok(list[i].days >= list[i - 1].days)
})

test('after the last feast of the year the next is Nowruz', () => {
  const [first] = upcoming(CATALOG, { y: 1404, m: 12, d: 29 })
  assert.equal(first.festival.slug, 'nowruz')
  assert.deepEqual(first.start, { y: 1405, m: 1, d: 1 })
})

test('year fractions and Gregorian labels for the reference year', () => {
  const nowruz = CATALOG.find((f) => f.slug === 'nowruz')!
  const sadeh = CATALOG.find((f) => f.slug === 'sadeh')!
  assert.equal(yearFraction(nowruz), 0)
  assert.ok(Math.abs(yearFraction(sadeh)! - 315 / 365) < 1e-9)
  assert.equal(gregorianLabel(nowruz), '۲۱ مارس')
  assert.equal(yearFraction(CATALOG.find((f) => f.slug === 'gahanbar')!), null)
})

test('tehranToday reads the calendar day in Tehran, not in the browser zone', () => {
  // 20:31 UTC on 20 March 2026 is already 21 March, Nowruz, in Tehran (UTC+3:30)
  assert.deepEqual(tehranToday(new Date(Date.UTC(2026, 2, 20, 20, 31))), { y: 1405, m: 1, d: 1 })
  assert.deepEqual(tehranToday(new Date(Date.UTC(2026, 2, 20, 20, 29))), { y: 1404, m: 12, d: 29 })
})
