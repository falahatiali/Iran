import assert from 'node:assert/strict'
import { test } from 'node:test'
import { dayNumber, fromDayNumber } from '../daily/calendar'
import { fromHijri, hijriMonthLength, toHijri } from './hijri'

const g = (s: string) => { const [y, m, d] = s.split('-').map(Number); return { y, m, d } }
const h = (s: string) => { const x = toHijri(g(s)); return `${x.y}/${x.m}/${x.d}` }

test('month starts of the official Iranian calendar', () => {
  // qamari (calendar-center rows) and the 1405 calendar
  assert.equal(h('1848-11-28'), '1265/1/1')
  assert.equal(h('1979-02-11'), '1399/3/13')
  assert.equal(h('2025-12-22'), '1447/7/1')
  assert.equal(h('2026-03-21'), '1447/10/1')
  assert.equal(h('2026-06-16'), '1448/1/1')
  assert.equal(h('2026-12-11'), '1448/7/1')
  assert.equal(h('2026-12-12'), '1448/7/2')
  assert.equal(h('2027-02-08'), '1448/9/1')
  assert.equal(h('2027-03-10'), '1448/10/1')
})

test('months seen a day off the printed calendar keep the day they were seen', () => {
  assert.equal(h('2022-05-03'), '1443/10/1') // Fitr 1401
  assert.equal(h('2019-05-07'), '1440/9/1')
})

test('known days are marked exact; days beyond the calendars are estimates', () => {
  assert.equal(toHijri(g('2026-12-12')).exact, true)
  assert.equal(toHijri(g('2027-03-20')).exact, true)
  assert.equal(toHijri(g('2027-06-01')).exact, false)
  assert.equal(toHijri(g('1800-01-01')).exact, false)
})

test('every day from 1600 to 2250 goes there and back, one day after another', () => {
  let prev = toHijri(fromDayNumber(dayNumber(g('1600-01-01')) - 1))
  for (let n = dayNumber(g('1600-01-01')); n <= dayNumber(g('2250-12-31')); n++) {
    const day = fromDayNumber(n)
    const x = toHijri(day)
    const back = fromHijri(x)
    assert.ok(back && dayNumber(back) === n, `round trip ${n}`)
    const next = x.d === prev.d + 1 && x.m === prev.m && x.y === prev.y
    const newMonth = x.d === 1 && (prev.d === 29 || prev.d === 30) && (x.y * 12 + x.m === prev.y * 12 + prev.m + 1)
    assert.ok(next || newMonth, `step at ${n}: ${prev.y}/${prev.m}/${prev.d} → ${x.y}/${x.m}/${x.d}`)
    prev = x
  }
})

test('an estimate stays within two days of the arithmetic (tabular) calendar and of the table edge', () => {
  // 1 Muharram 1 AH: 16 July 622 (Julian) = 19 July 622 (Gregorian, proleptic), by the civil reckoning
  const epoch = fromHijri({ y: 1, m: 1, d: 1 })!
  assert.ok(Math.abs(dayNumber(epoch) - dayNumber({ y: 622, m: 7, d: 19 })) <= 2)
  assert.ok([29, 30].includes(hijriMonthLength(1500, 1)))
  assert.ok([29, 30].includes(hijriMonthLength(1000, 12)))
})

test('a day the month does not have is refused', () => {
  assert.equal(fromHijri({ y: 1447, m: 12, d: 30 }), null) // 29 days in the 1405 calendar
  assert.equal(fromHijri({ y: 1448, m: 13, d: 1 }), null)
  assert.deepEqual(fromHijri({ y: 1448, m: 7, d: 2 }), { y: 2026, m: 12, d: 12, exact: true })
})
