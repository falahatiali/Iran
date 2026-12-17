import assert from 'node:assert/strict'
import { test } from 'node:test'
import type { StampId } from '../passport/stamps'
import {
  decodeYear, defaultYear, encodeYear, factsOf, isReportSeason, jalaliOf, monthName, numbersOf, titleOf, yearReport, yearStart, yearsWithData, yearText,
  type YearInput,
} from './model'

const at = (iso: string) => Date.parse(iso)

test('a Solar Hijri year starts at midnight in Tehran on 1 Farvardin', () => {
  // Nowruz 1405 is 21 March 2026; midnight in Tehran is 20:30 UTC the day before
  assert.equal(yearStart(1405), at('2026-03-20T20:30:00Z'))
  assert.deepEqual(jalaliOf(at('2026-03-20T20:29:59Z')), { y: 1404, m: 12, d: 29 })
  assert.deepEqual(jalaliOf(at('2026-03-20T20:30:00Z')), { y: 1405, m: 1, d: 1 })
  assert.deepEqual(jalaliOf(at('2026-12-17T10:00:00Z')), { y: 1405, m: 9, d: 26 })
})

const input: YearInput = {
  stamps: [
    { id: 'dynasty:safavid' as StampId, at: at('2026-04-02T10:00:00Z') },
    { id: 'figure:shah-abbas-i' as StampId, at: at('2026-04-02T11:00:00Z') },
    { id: 'figure:nader-shah' as StampId, at: at('2026-10-05T11:00:00Z') },
    { id: 'quiz' as StampId, at: at('2026-10-06T11:00:00Z') },
    { id: 'dynasty:achaemenid' as StampId, at: at('2025-11-01T10:00:00Z') }, // 1404
    { id: 'dynasty:sasanian' as StampId, at: at('2026-03-20T20:00:00Z') }, // the last half hour of 1404
  ],
  pages: [
    { path: '/dynasty/safavid', at: at('2026-04-02T10:00:00Z'), pct: 0.9, title: 'صفویان' },
    { path: '/king/nader-shah', at: at('2026-10-07T10:00:00Z'), pct: 0.6 },
    { path: '/cylinder', at: at('2026-10-08T10:00:00Z'), pct: 0.2 }, // not read half way
    { path: '/darius', at: at('2025-06-08T10:00:00Z'), pct: 1 },
  ],
  quiz: [{ date: '2026-10-05', correct: true }, { date: '2026-10-06', correct: false }, { date: '2026-10-09', correct: true }, { date: '2026-01-09', correct: true }],
  where: [{ date: '2026-12-17', won: true }, { date: '2026-12-18', won: false }],
}

test('a report counts only what falls inside the year', () => {
  const r = yearReport(1405, input)
  assert.deepEqual(r.dynasties, ['dynasty:safavid'])
  assert.deepEqual(r.figures, ['figure:shah-abbas-i', 'figure:nader-shah'])
  assert.deepEqual(r.pages.map((p) => p.path), ['/king/nader-shah', '/dynasty/safavid'])
  assert.deepEqual([r.quiz, r.where], [{ played: 3, won: 2 }, { played: 2, won: 1 }])
  // 13 Farvardin; 13, 14, 15, 17 Mehr; 26, 27 Azar
  assert.deepEqual([r.activeDays, r.busiestMonth, monthName(r.busiestMonth), r.empty], [7, 7, 'مهر', false])
  assert.equal(r.first?.id, 'dynasty:safavid')

  const before = yearReport(1404, input)
  assert.deepEqual([before.dynasties.length, before.pages.length, before.quiz.played, before.where.played], [2, 1, 1, 0])
  const none = yearReport(1403, input)
  assert.deepEqual([none.empty, none.activeDays, none.busiestMonth, none.first], [true, 0, 0, null])
  assert.deepEqual(yearsWithData(input, 1405), [1405, 1404])
  assert.deepEqual(yearsWithData({ stamps: [], pages: [], quiz: [], where: [] }, 1405), [1405])
})

test('the numbers travel in a code; a code that is not one is refused', () => {
  const n = numbersOf(yearReport(1405, input))
  assert.deepEqual(n, { year: 1405, dynasties: 1, figures: 2, pages: 2, quiz: 2, where: 1, days: 7, month: 7 })
  assert.equal(encodeYear(n), '1405.1.2.2.2.1.7.7')
  assert.deepEqual(decodeYear('1405.1.2.2.2.1.7.7'), n)
  for (const bad of ['', '1405', '1405.1.2.2.2.1.7', '1405.1.2.2.2.1.7.13', '1300.1.2.2.2.1.7.7', '1405.201.2.2.2.1.7.7', '1405.1.2.2.2.1.367.7', '1405.1.2.2.2.1.0.7', '1405.1.2.2.2.1.7.0', '1405.a.2.2.2.1.7.7', 5]) assert.equal(decodeYear(bad), null, String(bad))
  assert.deepEqual(decodeYear('1405.0.0.0.0.0.0.0')?.days, 0)
})

test('titles, the lines of a report, the words, and the season', () => {
  const n = numbersOf(yearReport(1405, input))
  assert.equal(titleOf(n).name, 'رهگذر') // 3 + 4 + 2 + 2 + 1 = 12
  assert.equal(titleOf({ ...n, pages: 400 }).name, 'راه‌بلد')
  assert.equal(titleOf(decodeYear('1405.0.0.0.0.0.0.0')!).name, 'تازه‌رسیده')
  assert.deepEqual(factsOf(n).map((f) => `${f.value} ${f.label}`), ['۱ دودمان', '۲ فرمانروا', '۲ صفحهٔ خوانده', '۲ آزمونک درست', '۱ استانِ پیداشده', '۷ روز با تاریخ ایران'])
  assert.deepEqual(factsOf(decodeYear('1405.0.0.0.0.0.0.0')!), [])
  assert.match(yearText(n, 'سارا'), /^کارنامهٔ ۱۴۰۵ سارا در تاریخ ایران: ۱ دودمان، ۲ فرمانروا، ۲ صفحهٔ خوانده\. نشان امسال: «رهگذر»\./)
  assert.match(yearText(decodeYear('1405.0.0.0.0.0.0.0')!, null), /کارنامهٔ ۱۴۰۵ من .*تازه شروع کرده‌ام/)
  assert.deepEqual([defaultYear({ y: 1406, m: 1, d: 10 }), defaultYear({ y: 1406, m: 1, d: 16 }), defaultYear({ y: 1405, m: 12, d: 20 })], [1405, 1406, 1405])
  assert.deepEqual([{ y: 1405, m: 12, d: 14 }, { y: 1405, m: 12, d: 15 }, { y: 1406, m: 1, d: 15 }, { y: 1406, m: 1, d: 16 }, { y: 1405, m: 9, d: 26 }].map(isReportSeason), [false, true, true, false, false])
})
