import assert from 'node:assert/strict'
import { test } from 'node:test'
import { convert, dayOf, monthLength } from './convert'
import { isHoliday, monthDays, occasionsOn } from './occasions'

const day = (y: number, m: number, d: number) => { const r = convert('gregorian', y, m, d); assert.ok(r.ok); return r.day }
const titles = (y: number, m: number, d: number) => occasionsOn(day(y, m, d)).map((o) => o.title)

test('solar, Gregorian and lunar dates agree with the official calendar', () => {
  const t = dayOf({ y: 2026, m: 12, d: 12 })
  assert.deepEqual(t.j, { y: 1405, m: 9, d: 21 })
  assert.deepEqual(t.h, { y: 1448, m: 7, d: 2 })
  assert.equal(t.weekday, 0) // Saturday
  assert.equal(t.hExact, true)
})

test('Nowruz 1405: 21 March 2026 is 1 Farvardin, a holiday, and also Eid al-Fitr', () => {
  const o = occasionsOn(day(2026, 3, 21))
  assert.ok(o.some((x) => x.title.includes('نوروز') && x.holiday))
  assert.ok(o.some((x) => x.title === 'عید سعید فطر' && x.holiday))
  assert.ok(o.some((x) => x.title === 'روز جهانی نوروز'))
})

test('Nowruz boundaries over many years: 1 Farvardin is never missing, 29/30 Esfand ends the year', () => {
  for (let y = 1300; y <= 1500; y++) {
    const first = convert('jalali', y, 1, 1)
    assert.ok(first.ok)
    const last = convert('jalali', y - 1, 12, monthLength('jalali', y - 1, 12))
    assert.ok(last.ok)
    assert.equal(first.day.n - last.day.n, 1, `year ${y}`)
    assert.ok([29, 30].includes(monthLength('jalali', y, 12)))
  }
  // known leap years of the official calendar
  assert.equal(monthLength('jalali', 1403, 12), 30)
  assert.equal(monthLength('jalali', 1404, 12), 29)
  assert.equal(monthLength('jalali', 1408, 12), 30)
})

test('known days in the three calendars', () => {
  assert.deepEqual(dayOf({ y: 1979, m: 2, d: 11 }).j, { y: 1357, m: 11, d: 22 })
  assert.deepEqual(dayOf({ y: 2025, m: 3, d: 20 }).j, { y: 1403, m: 12, d: 30 }) // the leap day before Nowruz 1404
  assert.deepEqual(dayOf({ y: 2025, m: 3, d: 21 }).j, { y: 1404, m: 1, d: 1 })
  assert.deepEqual(dayOf({ y: 2000, m: 2, d: 29 }).j, { y: 1378, m: 12, d: 10 })
  assert.equal(dayOf({ y: 2026, m: 12, d: 18 }).weekday, 6) // Friday
})

test('refuses days a month does not have', () => {
  assert.deepEqual(convert('jalali', 1404, 12, 30), { ok: false, error: 'day' })
  assert.deepEqual(convert('jalali', 1403, 12, 30).ok, true)
  assert.deepEqual(convert('gregorian', 2026, 2, 29), { ok: false, error: 'day' })
  assert.deepEqual(convert('gregorian', 2028, 2, 29).ok, true)
  assert.deepEqual(convert('jalali', 1405, 7, 31), { ok: false, error: 'day' })
  assert.deepEqual(convert('hijri', 1448, 13, 1), { ok: false, error: 'month' })
  assert.deepEqual(convert('jalali', 0, 1, 1), { ok: false, error: 'year' })
  assert.deepEqual(convert('jalali', 1405, 1.5, 1), { ok: false, error: 'month' })
})

test('every converted day comes back the same through each calendar', () => {
  for (const g of [{ y: 1900, m: 3, d: 21 }, { y: 1999, m: 12, d: 31 }, { y: 2026, m: 12, d: 12 }, { y: 2055, m: 7, d: 4 }, { y: 2100, m: 1, d: 1 }]) {
    const t = dayOf(g)
    for (const cal of ['jalali', 'hijri'] as const) {
      const key = cal === 'jalali' ? t.j : t.h
      const r = convert(cal, key.y, key.m, key.d)
      assert.ok(r.ok)
      assert.equal(r.day.n, t.n)
    }
  }
})

test('lunar holidays: Safar 30 moves to the 29th when the month is short; Ashura 1448 is a holiday', () => {
  const ashura = occasionsOn(day(2026, 6, 25)).find((o) => o.title.startsWith('عاشورا'))
  assert.ok(ashura && ashura.holiday, 'Muharram 10, 1448 is 25 June 2026')
  // Safar 1448 began on 16 July 2026 and has 29 days, so «شهادت امام هشتم شیعیان» (30 Safar) is marked on its 29th: 13 August
  const l = day(2026, 8, 13)
  assert.deepEqual(l.h, { y: 1448, m: 2, d: 29 })
  assert.ok(occasionsOn(l).some((o) => o.title.startsWith('شهادت امام هشتم') && o.holiday))
  assert.ok(!occasionsOn(day(2026, 8, 12)).some((o) => o.title.startsWith('شهادت امام هشتم')))
})

test('the official holidays of the solar year are all marked', () => {
  const need = [[1, 1], [1, 2], [1, 3], [1, 4], [1, 12], [1, 13], [3, 14], [3, 15], [11, 22], [12, 29]]
  for (const [m, d] of need) {
    const r = convert('jalali', 1405, m, d)
    assert.ok(r.ok)
    assert.ok(occasionsOn(r.day).some((o) => o.holiday), `${m}/${d}`)
  }
})

test('festivals from the site appear on their days', () => {
  const y = convert('jalali', 1405, 9, 30)
  assert.ok(y.ok && occasionsOn(y.day).some((o) => o.href === '/festivals/yalda'))
  const t = convert('jalali', 1405, 4, 13)
  assert.ok(t.ok && occasionsOn(t.day).some((o) => o.href === '/festivals/tirgan'))
})

test('a month of the grid has the right length, starts on the right weekday and counts Fridays as days off', () => {
  const m = monthDays(1405, 9)
  assert.equal(m.length, 30)
  assert.equal(m[0].day.weekday, 1) // 22 November 2026 is a Sunday: یکشنبه
  assert.equal(m[0].day.g.d, 22)
  assert.equal(m[0].day.g.m, 11) // 1 Azar 1405 = 22 November 2026
  assert.ok(m.filter((x) => x.day.weekday === 6).every((x) => x.off))
  const ids = titles(2026, 12, 1)
  assert.ok(ids.includes('روز جهانی ایدز'))
  assert.equal(isHoliday(day(2026, 12, 12)), false)
})

test('no person or body of the Islamic Republic is named, official holidays stay marked, Iranian days come first', () => {
  const banned = /خمینی|پاسدار|جانباز|ارتش|جمهوری اسلامی|انقلاب اسلامی|قیام ۱۵/
  for (let m = 1; m <= 12; m++) {
    for (let d = 1; d <= monthLength('jalali', 1405, m); d++) {
      const r = convert('jalali', 1405, m, d)
      assert.ok(r.ok)
      const o = occasionsOn(r.day)
      for (const x of o) assert.ok(!banned.test(x.title), x.title)
      assert.deepEqual(o.map((x) => x.rank), [...o.map((x) => x.rank)].sort((a, b) => a - b))
    }
  }
  const brj = convert('jalali', 1405, 4, 23)
  assert.ok(brj.ok && occasionsOn(brj.day).some((o) => o.title.includes('برجام')))
})
