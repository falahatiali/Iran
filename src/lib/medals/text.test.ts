import assert from 'node:assert/strict'
import { test } from 'node:test'
import { dynasties } from '../../data/dynasties'
import { gradeRule, nextLine, progressLine } from './text'
import { standings, type Shelf } from './rules'

const shelves: Shelf[] = dynasties.map((d) => ({ dynasty: d.slug, rulers: d.rulers.map((r) => r.id) }))
const stand = (held: string[], id: string) => standings(shelves, new Set(held)).find((s) => s.medal.id === id)!

test('what to do next, for each stage of a dynasty medal', () => {
  assert.equal(nextLine(stand([], 'achaemenids')), 'صفحهٔ دودمان را بخوان')
  assert.equal(nextLine(stand(['dynasty:achaemenids'], 'achaemenids')), '۶ فرمانروای دیگر برای سیم')
  assert.equal(progressLine(stand(['dynasty:achaemenids', 'figure:cyrus-ii'], 'achaemenids')), '۱ از ۶ فرمانروا')
  assert.equal(progressLine(stand([], 'achaemenids')), null)
})

test('the top grade says so, and the grand medal counts dynasties', () => {
  const full = shelves.flatMap((s) => [`dynasty:${s.dynasty}`, ...s.rulers.map((r) => `figure:${r}`)])
  assert.equal(nextLine(stand(full, 'achaemenids')), 'بالاترین درجه را داری')
  assert.equal(nextLine(stand(['dynasty:elam'], 'grand-ferdowsi')), '۴۶ دودمان دیگر')
})

test('the rule of each grade', () => {
  assert.equal(gradeRule(1, { silver: 4, gold: 7 }), 'صفحهٔ دودمان را بخوان')
  assert.equal(gradeRule(2, { silver: 4, gold: 7 }), 'صفحهٔ دودمان و پروندهٔ ۴ فرمانروای آن را بخوان')
  assert.equal(gradeRule(3, { silver: 4, gold: 7 }), 'صفحهٔ دودمان و پروندهٔ ۷ فرمانروای آن را بخوان')
})

test('the words of «نشان بیهقی» count proposals, not dynasties', () => {
  const at = (n: number) => standings(shelves, new Set(), n).find((s) => s.medal.id === 'grand-beyhaqi')!
  assert.equal(nextLine(at(0)), 'یک پیشنهاد اصلاحِ پذیرفته‌شده')
  assert.equal(nextLine(at(1)), '۴ پیشنهاد پذیرفته‌شدهٔ دیگر برای سیم')
  assert.equal(progressLine(at(1)), '۱ از ۵ پیشنهاد')
  assert.equal(progressLine(at(20)), null)
})
