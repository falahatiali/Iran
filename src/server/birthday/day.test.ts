import assert from 'node:assert/strict'
import { test } from 'node:test'
import { CATALOG } from '../../data/festivals/catalog'
import { fromKey, keyOf, resolveBirthday, daysIn } from '../../lib/birthday/date'
import { exactDayEntries } from '../daily/onThisDay'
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
  for (const e of day.events) assert.ok(e.sources.length > 0, e.id)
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
  const exactDays = new Set(exactDayEntries().map((e) => `${e.m}-${e.d}`))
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
  const cards = await birthdayCards(today)
  assert.equal(cards.length, 366)
  assert.equal(new Set(cards.map((c) => c.id)).size, 366)
  const sadeh = cards.find((c) => c.id === '11-10')!
  assert.match(sadeh.sub!, /سده/)
  assert.match(cards.find((c) => c.id === '08-10')!.sub!, /زادهٔ جشن آبانگان/)
  for (const c of cards) assert.ok(c.title && c.sub && c.kicker, c.id)
})

test('the share card text: the ancient day name, its feast, a twin of that very day, and no year', async () => {
  const { dayCardText } = await import('../../lib/birthday/cardText')
  const aban10 = dayCardText(await birthdayDay(fromKey('08-10', today)!, today), 'سارا')
  assert.equal(aban10.big, 'من آبان\u200Cروزم')
  assert.equal(aban10.name, 'سارا')
  assert.equal(aban10.lines[0], 'زادهٔ جشن آبانگان')
  assert.match(aban10.lines[1], /^هم‌روز با /)
  const unnamed = dayCardText(await birthdayDay(fromKey('06-31', today)!, today), null)
  assert.equal(unnamed.big, 'من زادهٔ ۳۱ شهریورم')
  assert.equal(unnamed.lines[0], 'روزی که در گاه‌شمار باستان نامی نداشت')
  const dey1 = dayCardText(await birthdayDay(fromKey('10-01', today)!, today), null)
  assert.doesNotMatch(dey1.lines.join(' '), /قاسملو/, 'a politician is not named on a card')
  assert.match(dey1.lines[1], /^هم‌روز با /)
  const mehr1 = dayCardText(await birthdayDay(fromKey('07-01', today)!, today), null)
  assert.equal(mehr1.big, 'من هرمزدروزم')
  assert.match(mehr1.lines[0], /^هرمزدروز: روزِ /)
  for (let m = 1; m <= 12; m++) for (let d = 1; d <= daysIn('jalali', m); d++) {
    const t = dayCardText(await birthdayDay(fromKey(keyOf({ m, d }), today)!, today), null)
    const all = [t.big, ...t.lines].join(' ')
    assert.doesNotMatch(all, /[0-9]/, `${m}-${d}: Latin digits`)
    assert.doesNotMatch(all, /۱[۳۴]\d\d|undefined|null/, `${m}-${d}: ${all}`)
    assert.ok(t.lines.length >= 2 && t.lines.length <= 3, `${m}-${d}`)
  }
})

test('every day of the year: its own births on that very day, each with a source link; events by importance; deaths apart', async () => {
  let thin = 0
  for (let m = 1; m <= 12; m++) for (let d = 1; d <= daysIn('jalali', m); d++) {
    const day = await birthdayDay(fromKey(keyOf({ m, d }), today)!, today)
    const all = [...day.births, ...day.events, ...day.deaths]
    for (const it of all) {
      assert.match(it.sourceUrl, /^https:\/\//, it.id)
      assert.ok(it.sources.length > 0 && it.sources.every((s) => s.url), it.id)
      assert.ok(Math.abs(it.offset) <= 3, it.id)
      assert.doesNotMatch(it.date, /[0-9]/, `${it.id}: Latin digits in ${it.date}`)
    }
    assert.ok(day.births.every((b) => b.kind === 'birth') && day.events.every((e) => e.kind === 'event') && day.deaths.every((x) => x.kind === 'death' && x.offset === 0))
    if (!day.births.some((b) => b.offset === 0)) thin++
    for (let i = 1; i < day.events.length; i++) if (day.events[i].offset === day.events[i - 1].offset && day.events[0].offset === 0) assert.ok(day.events[i - 1].importance >= day.events[i].importance, `${m}-${d} events out of order`)
    assert.ok(day.story.length <= 4)
  }
  assert.ok(thin < 20, `days without a birth of their own: ${thin}`)
})

test('18 Aban: Abangan is not this day, but its births are on 18 Aban in every year, and the Fitileh row is not on top', async () => {
  const day = await birthdayDay(fromKey('08-18', today)!, today)
  assert.ok(day.ancient.named && day.ancient.name === 'رشن' && !day.ancient.feast)
  for (const b of day.births.filter((x) => x.offset === 0 && x.y >= 1800)) assert.match(b.date, /^۱۸ آبان /, b.id)
  const fitileh = day.events.findIndex((e) => e.title.includes('فیتیله'))
  assert.ok(fitileh === -1 || fitileh === day.events.length - 1, `Fitileh at ${fitileh} of ${day.events.length}`)
})

test('10 Aban is Aban-day, the feast of Abangan; the 31st of a first-half month has no ancient name', async () => {
  const aban = await birthdayDay(fromKey('08-10', today)!, today)
  assert.ok(aban.ancient.named && aban.ancient.rooz === 'آبان\u200cروز' && aban.ancient.feast)
  assert.equal(aban.ancient.festival?.slug, 'abangan')
  assert.match(aban.story[0].text, /«آبان‌روز».*جشن آبانگان/)
  const last = await birthdayDay(fromKey('06-31', today)!, today)
  assert.deepEqual({ named: last.ancient.named, festival: last.ancient.festival }, { named: false, festival: null })
})

test('every month has one verse, from Ganjoor, with its poem link, a reason, and the month it names or its festival', async () => {
  const { MONTH_VERSES } = await import('../../data/calendar/monthVerses')
  assert.deepEqual(MONTH_VERSES.map((v) => v.m), [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12])
  for (const v of MONTH_VERSES) {
    assert.match(v.url, /^https:\/\/ganjoor\.net\/[a-z0-9\-/]+$/, `${v.m}`)
    assert.ok(v.a && v.b && v.poet && v.ref && v.why, `${v.m}`)
    assert.doesNotMatch(v.ref, /[0-9]/, `${v.m}: Persian digits`)
    const day = await birthdayDay(fromKey(`${String(v.m).padStart(2, '0')}-01`, today)!, today)
    assert.equal(day.month!.verse!.url, v.url)
  }
  // the verse is about the month: its name (or its feast's) is in the couplet
  const names = ['فروردین', 'اردیبهشت', 'خرداد', 'تیرگان', 'مرداد', 'شهریور', 'مهر', 'آبان', 'آذر', 'ماه دی', 'بهمن', 'سپندارمذ']
  MONTH_VERSES.forEach((v, i) => assert.ok(`${v.a} ${v.b}`.replace(/\u200c/g, '').includes(names[i]), `${v.m}: ${names[i]}`))
})
