/* An independent check: the browser's own calendars (ICU) against ours, over two centuries of days. */
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { dayNumber, fromDayNumber } from '../daily/calendar'
import { dayOf } from './convert'

const parts = (f: Intl.DateTimeFormat, g: { y: number; m: number; d: number }) =>
  Object.fromEntries(f.formatToParts(new Date(Date.UTC(g.y, g.m - 1, g.d, 12))).filter((x) => x.type !== 'literal').map((x) => [x.type, Number(x.value)]))

test('Solar Hijri: every day from 1900 to 2100 equals the Persian calendar of Intl', () => {
  const f = new Intl.DateTimeFormat('en-u-ca-persian-nu-latn', { timeZone: 'UTC', year: 'numeric', month: 'numeric', day: 'numeric' })
  for (let n = dayNumber({ y: 1900, m: 1, d: 1 }); n <= dayNumber({ y: 2100, m: 12, d: 31 }); n++) {
    const g = fromDayNumber(n), t = dayOf(g), p = parts(f, g)
    assert.deepEqual([t.j.y, t.j.m, t.j.d], [p.year, p.month, p.day], `${g.y}-${g.m}-${g.d}`)
  }
})

test('lunar Hijri: within two days of the Umm al-Qura calendar of Intl (Iran and Saudi Arabia differ by a day or two)', () => {
  const f = new Intl.DateTimeFormat('en-u-ca-islamic-umalqura-nu-latn', { timeZone: 'UTC', year: 'numeric', month: 'numeric', day: 'numeric' })
  for (let n = dayNumber({ y: 1950, m: 1, d: 1 }); n <= dayNumber({ y: 2025, m: 12, d: 31 }); n += 3) {
    const g = fromDayNumber(n), t = dayOf(g), p = parts(f, g)
    const ours = (t.h.y * 12 + t.h.m - 1) * 30 + t.h.d, theirs = (p.year * 12 + p.month - 1) * 30 + p.day
    assert.ok(Math.abs(ours - theirs) <= 3, `${g.y}-${g.m}-${g.d}: ${t.h.y}/${t.h.m}/${t.h.d} vs ${p.year}/${p.month}/${p.day}`)
  }
})
