import assert from 'node:assert/strict'
import { test } from 'node:test'
import { addDays, countdown, dayLine, dayNumber, hijriDay, isoOf, offsets, openInstalments, problems, progressOf, scaleNote, type Instalment, type Series } from './engine'

const inst = (id: string, day: number, over: Partial<Instalment> = {}): Instalment => ({ id, day, dateLabel: id, anchor: 'ب', title: id, text: 'الف ب', locator: 'کتاب', url: 'https://example.org/', ...over })
const series = (days: number[], scale = 1): Series => ({
  id: 'demo', title: 't', subtitle: 's', blurb: 'b', scale,
  source: { work: 'w', author: 'a', edition: 'e', url: 'https://example.org/', rights: 'r' },
  instalments: days.map((d, i) => inst(`i${i + 1}`, d)),
})

test('days: real calendar days only, and arithmetic across month and year ends', () => {
  assert.equal(dayNumber('2026-12-30'), 20817)
  for (const bad of ['2026-02-30', '2026-13-01', '26-1-1', '', null, 5, '2026-12-30T00:00']) assert.equal(dayNumber(bad), null, String(bad))
  assert.equal(addDays('2026-12-30', 3), '2027-01-02')
  assert.equal(addDays('2028-02-28', 1), '2028-02-29')
  assert.equal(isoOf(new Date(2026, 0, 5, 23, 59)), '2026-01-05')
})

test('the Hijri day count follows the calendar: a month is 29 or 30 days, a year about 354', () => {
  assert.equal(hijriDay(437, 1, 2) - hijriDay(437, 1, 1), 1)
  const month = hijriDay(437, 2, 1) - hijriDay(437, 1, 1)
  assert.ok(month === 29 || month === 30)
  const year = hijriDay(438, 1, 1) - hijriDay(437, 1, 1)
  assert.ok(year === 354 || year === 355)
})

test('offsets keep the gaps between the dates, divided by the scale', () => {
  assert.deepEqual(offsets(series([100, 101, 110, 200])), [0, 1, 10, 100])
  assert.deepEqual(offsets(series([100, 107, 121, 240], 7)), [0, 1, 3, 20])
})

test('the first instalment opens on the day the reader begins; none opens early', () => {
  const s = series([0, 1, 10])
  const p0 = progressOf(s, '2026-12-30', '2026-12-30')!
  assert.deepEqual([p0.elapsed, p0.open, p0.total], [0, 1, 3])
  assert.deepEqual(p0.next, { index: 1, inDays: 1, onIso: '2026-12-31' })
  assert.equal(progressOf(s, '2026-12-30', '2026-12-31')!.open, 2)
  assert.equal(progressOf(s, '2026-12-30', '2027-01-08')!.open, 2, 'the tenth day is not yet')
  assert.equal(progressOf(s, '2026-12-30', '2027-01-09')!.open, 3)
})

test('after the last one there is nothing next; a clock set back is day 0; a bad day is no progress', () => {
  const s = series([0, 1, 10])
  assert.equal(progressOf(s, '2026-01-01', '2030-01-01')!.next, null)
  assert.equal(progressOf(s, '2026-12-30', '2026-12-01')!.open, 1)
  assert.equal(progressOf(s, 'x', '2026-12-01'), null)
})

test('a reader who joins months later starts at the first instalment', () => {
  const s = series([0, 1, 10])
  assert.equal(progressOf(s, '2027-06-01', '2027-06-01')!.open, 1)
  assert.equal(progressOf(s, '2026-12-30', '2027-06-01')!.open, 3)
})

test('open instalments are the first ones in order', () => {
  const s = series([0, 1, 10])
  assert.deepEqual(openInstalments(s, progressOf(s, '2026-12-30', '2026-12-31')!).map((i) => i.id), ['i1', 'i2'])
})

test('the words: countdown, the first day, the scale', () => {
  assert.equal(countdown(1), 'فردا')
  assert.equal(countdown(5), '۵ روز دیگر')
  assert.equal(countdown(21), '۳ هفتهٔ دیگر')
  assert.equal(countdown(150), 'حدود ۵ ماه دیگر')
  assert.equal(dayLine(progressOf(series([0, 1]), '2026-12-30', '2026-12-30')!, 3), 'امروز، روز اولِ سفر توست')
  assert.equal(dayLine(progressOf(series([0, 1, 50]), '2026-12-30', '2027-01-02')!, 49), 'روز ۴ از سفر تو (سفر ۵۰ روز است)')
  assert.equal(scaleNote(series([0, 1])), null)
  assert.match(scaleNote(series([0, 7], 7))!, /هر روز تو برابر یک هفته از این سفر است/)
})

test('a sound series has no problems; each kind of fault is found', () => {
  assert.deepEqual(problems(series([0, 1, 10])), [])
  assert.match(problems(series([]))[0], /no instalments/)
  assert.match(problems(series([5, 5]))[0], /does not open after/)
  assert.match(problems(series([0, 3, 4], 7)).join(), /does not open after/, 'a scale that folds two dates into one day is refused')
  const bad = series([0, 1]); const first = bad.instalments[0] as { anchor: string }; first.anchor = 'نیست'
  assert.match(problems(bad)[0], /dating words are not in the text/)
  assert.match(problems({ ...series([0, 1]), scale: 0 })[0], /scale/)
})
