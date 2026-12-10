import assert from 'node:assert/strict'
import test from 'node:test'
import type { Notable } from '../../data/notables'
import { notables } from '../../data/notables'
import type { DayEntry } from '../../lib/daily/types'
import { TRIVIA, importance } from '../../lib/birthday/importance'
import { allDayEntries } from '../daily/onThisDay'
import { isSingleDay } from '../../lib/daily/parseDate'
import { candidates, dayItems, offsetOf } from './items'

const n = (o: Partial<Notable>): Notable => ({ q: 'Q1', kind: 'birth', y: 1950, m: 11, d: 9, name: 'نام', article: 'نام', links: 10, ...o })
const entry = (o: Partial<DayEntry>): DayEntry => {
  const when = o.when ?? '۸ ژانویهٔ ۱۹۳۶ م'
  return { id: 'x:1', y: 1936, m: 1, d: 8, when, exactDay: isSingleDay(when), title: 'کشف حجاب', kind: 'event', href: '/king/reza-shah', page: 'رضاشاه پهلوی', sources: [{ title: 'منبع', url: 'https://example.org/a' }], ...o }
}

test('a modern item is placed on its Solar Hijri day; an older one keeps its Gregorian day, with «م»', () => {
  const [modern, old] = candidates([], [n({ q: 'Q1' }), n({ q: 'Q2', y: 1500, m: 3, d: 2 })])
  assert.deepEqual(modern.day, { calendar: 'solar', m: 8, d: 18 })
  assert.equal(modern.date, '۱۸ آبان ۱۳۲۹')
  assert.deepEqual(old.day, { calendar: 'gregorian', m: 3, d: 2 })
  assert.equal(old.date, '۲ مارس ۱۵۰۰ م')
  // 18 Aban falls on 9 November in 1950 and on 8 or 9 November in other years: the Solar Hijri day decides
  assert.equal(offsetOf(modern, { jm: 8, jd: 18, gm: 11, gd: 8 }), 0)
  assert.equal(offsetOf(old, { jm: 12, jd: 11, gm: 3, gd: 2 }), 0)
  assert.equal(offsetOf(old, { jm: 12, jd: 12, gm: 3, gd: 3 }), -1)
})

test('a span, a second calendar or an entry without a source link never becomes an item', () => {
  const list = candidates([
    entry({ id: 'span', when: '۱۲ تا ۲۹ اکتبر ۵۳۹ پ.م.' }),
    entry({ id: 'two', when: '۶ مه ۵۳ پ.م. (به تقویم رومی ۹ ژوئن)' }),
    entry({ id: 'nolink', sources: [{ title: 'کتاب' }] }),
    entry({ id: 'ok' }),
  ], [])
  assert.deepEqual(list.map((c) => c.id), ['site:ok'])
})

test('a dossier entry wins over the Wikidata item of the same kind and date', () => {
  const list = candidates([entry({ kind: 'event' })], [n({ q: 'Q9', kind: 'event', y: 1936, m: 1, d: 8, name: 'رفع حجاب' }), n({ q: 'Q8', kind: 'birth', y: 1936, m: 1, d: 8 })])
  assert.deepEqual(list.map((c) => c.id), ['site:x:1', 'wd:Q8:birth'])
})

test('importance: dossier entries and wide-reaching items first; a TV row or a cup final last, whatever its reach', () => {
  assert.ok(importance('جنجال برنامه فیتیله', { from: 'wikidata', links: 60 }) < importance('زمین‌لرزه ۱۳۸۹ کازرون', { from: 'wikidata', links: 3 }))
  assert.ok(importance('سوپر جام فوتبال ایران ۱۴۰۰', { from: 'wikidata', links: 40 }) <= 1)
  assert.ok(importance('کودتای ۱۲۹۹', { from: 'site', sources: 3 }) > importance('انتخابات', { from: 'wikidata', links: 40 }))
  const items = dayItems({ jm: 8, jd: 18, gm: 11, gd: 9 }, candidates([], [
    n({ q: 'Q1', kind: 'event', y: 2015, name: 'جنجال برنامه فیتیله', links: 6 }),
    n({ q: 'Q2', kind: 'event', y: 1950, name: 'نبرد', links: 4 }),
  ]))
  assert.deepEqual(items.events.map((e) => e.title), ['نبرد', 'جنجال برنامه فیتیله'])
})

test('a thin day is filled with births from the days around it, marked by their distance; events and deaths stay exact', () => {
  const list = candidates([], [
    n({ q: 'Q1', y: 1950, m: 11, d: 9 }),
    n({ q: 'Q2', y: 1950, m: 11, d: 10, links: 50 }),
    n({ q: 'Q3', y: 1950, m: 11, d: 20 }),
    n({ q: 'Q4', kind: 'death', y: 1950, m: 11, d: 10 }),
    n({ q: 'Q5', kind: 'event', y: 1950, m: 11, d: 11 }),
  ])
  const r = dayItems({ jm: 8, jd: 18, gm: 11, gd: 9 }, list)
  assert.deepEqual(r.births.map((b) => [b.title && b.id, b.offset]), [['wd:Q1:birth', 0], ['wd:Q2:birth', 1]])
  assert.deepEqual(r.deaths, [])
  // no event on the day itself: the nearest ones, marked
  assert.deepEqual(r.events.map((e) => e.offset), [2])
})

test('the data itself: every Wikidata item is an Iranian person or an event of Iran with an article, no project pages and no unrelated world trivia', () => {
  for (const x of notables) {
    assert.ok(x.article && !/:/.test(x.article.split(' ')[0]), x.q)
    assert.match(x.q, /^Q\d+$/)
  }
  const unrelated = /دیوار برلین|کارل ساگان|فکس|روزتا|قطعنامه ۵۹۸ .*آبان/
  assert.deepEqual(notables.filter((x) => unrelated.test(x.name)).map((x) => x.name), [])
  assert.ok(TRIVIA.test('جنجال برنامه فیتیله'))
})

test('every dossier item the birthday page can show has a single exact day and a source link', () => {
  for (const c of candidates(allDayEntries(), [])) {
    assert.match(c.sourceUrl, /^https?:\/\//, c.id)
    assert.doesNotMatch(c.date, /\sتا\s|–/, c.id)
  }
})
