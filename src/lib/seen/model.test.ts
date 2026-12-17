import test from 'node:test'
import assert from 'node:assert/strict'
import { provinces } from '../../data/provinces'
import { HERITAGE } from '../../data/heritage'
import { PROVINCE_SHAPES } from '../../data/provinces/map'
import { decodeSeen, EMPTY, encodeSeen, headline, HERITAGE_ORDER, nextMark, PROVINCE_ORDER, seenText, statsOf, titleFor, unseen, type Mark, type Seen } from './model'

test('the code holds exactly the site\'s provinces and every World Heritage property', () => {
  assert.deepEqual([...PROVINCE_ORDER].sort(), provinces.map((p) => p.slug).sort())
  for (const s of PROVINCE_ORDER) assert.ok(PROVINCE_SHAPES[s], `${s} has a shape on the map`)
  assert.equal(new Set(HERITAGE_ORDER).size, HERITAGE_ORDER.length)
  // a property added to the data must be appended to HERITAGE_ORDER (never inserted: old codes keep their meaning)
  assert.deepEqual([...HERITAGE_ORDER].sort(), HERITAGE.map((h) => h.slug).sort())
  assert.deepEqual(HERITAGE_ORDER.slice(0, 3), ['khorramabad-valley', 'shahr-e-sukhteh', 'chogha-zanbil'])
})

test('a map goes into a code and comes back the same', () => {
  const all: Seen = { provinces: Object.fromEntries(PROVINCE_ORDER.map((s, i) => [s, ((i % 2) + 1) as Mark])), heritage: [...HERITAGE_ORDER] }
  const some: Seen = { provinces: { tehran: 2, fars: 1, gilan: 1 }, heritage: ['persepolis', 'lut-desert'] }
  for (const seen of [EMPTY, some, all]) {
    const code = encodeSeen(seen)
    assert.match(code, /^a[A-Za-z0-9_-]{19}$/)
    assert.deepEqual(decodeSeen(code), { provinces: seen.provinces, heritage: HERITAGE_ORDER.filter((h) => seen.heritage.includes(h)) })
  }
  // the code of a known map never changes
  assert.equal(encodeSeen(some), encodeSeen({ provinces: { gilan: 1, fars: 1, tehran: 2 }, heritage: ['lut-desert', 'persepolis'] }))
})

test('what is not a code is refused', () => {
  for (const bad of ['', 'a', 'b' + 'A'.repeat(19), 'a' + 'A'.repeat(18), 'a' + '!'.repeat(19), 'a' + '_'.repeat(19), 42, null]) assert.equal(decodeSeen(bad), null, String(bad))
})

test('the numbers: provinces, area, people, heritage and the title', () => {
  assert.deepEqual(statsOf(EMPTY), { count: 0, lived: 0, total: 31, percent: 0, areaPercent: 0, peoplePercent: 0, heritage: 0, heritageTotal: 30, title: 'هنوز در آغاز راه' })
  const one = statsOf({ provinces: { qom: 1 }, heritage: [] })
  assert.equal(one.percent, 3)
  assert.ok(one.areaPercent >= 1, 'a marked province is never 0%')
  const all = statsOf({ provinces: Object.fromEntries(PROVINCE_ORDER.map((s) => [s, 2 as Mark])), heritage: [...HERITAGE_ORDER] })
  assert.deepEqual([all.percent, all.areaPercent, all.peoplePercent, all.lived, all.title], [100, 100, 100, 31, 'همهٔ ایران'])
  const most = statsOf({ provinces: Object.fromEntries(PROVINCE_ORDER.slice(1).map((s) => [s, 1 as Mark])), heritage: [] })
  assert.ok(most.percent < 100 && most.areaPercent < 100, 'only all of Iran is 100%')
  // Kerman and Sistan-Baluchestan are a fifth of the land and far less of the provinces
  const big = statsOf({ provinces: { kerman: 1, 'sistan-baluchestan': 1 }, heritage: [] })
  assert.ok(big.areaPercent > big.percent * 2)
  assert.deepEqual([0, 1, 16, 36, 56, 81, 100].map(titleFor), ['هنوز در آغاز راه', 'تازه‌سفر', 'مسافر', 'راه‌دیده', 'جهان‌دیده', 'ایران‌گرد', 'همهٔ ایران'])
})

test('marks cycle, the unseen come largest first, and the words fit the numbers', () => {
  assert.deepEqual([nextMark(0), nextMark(1), nextMark(2)], [1, 2, 0])
  const seen: Seen = { provinces: { kerman: 1 }, heritage: ['bam'] }
  assert.equal(unseen(seen)[0].slug, 'sistan-baluchestan')
  assert.equal(unseen(seen).length, 30)
  const s = statsOf(seen)
  assert.equal(headline(s, null), 'من ۳٪ ایران را دیده‌ام')
  assert.equal(headline(s, 'سارا'), 'سارا ۳٪ ایران را دیده است')
  assert.equal(seenText(s, null), 'من ۳٪ ایران را دیده‌ام: ۱ از ۳۱ استان و ۱ از ۳۰ میراث جهانی. تو چند درصد؟')
})
