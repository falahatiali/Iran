import { test } from 'node:test'
import assert from 'node:assert/strict'
import { MAP_CITIES } from '../../data/mapgame/cities'
import { MAP_COUNTIES } from '../../data/mapgame/counties'
import { CITY_FACTS, PROVINCE_FACTS } from '../../data/mapgame/facts'
import { PROVINCE_SHAPES } from '../../data/provinces/map'
import { provinces } from '../../data/provinces'
import { mulberry32, tehranDaySeed } from '../play/rng'
import { factLine } from './facts'
import { EMPTY_MINE, GOLD, LEVEL_FA, SILVER, found, levelOf, nearestGoal, progress, readMine, scored, weakest, type CountyIds, type Mine } from './mine'
import { MIN_CHOICES, bigPlaces, countyPlaces } from './places'
import { MAX_SEED, compare, makeupRound, parseBits, parseSeed, seededRound, squares, toBits, type Spots } from './practice'
import { ROUNDS, type Question } from './round'

const slugs = provinces.map((p) => p.slug).filter((s) => PROVINCE_SHAPES[s])
const counties = countyPlaces(MAP_COUNTIES)
const ids: CountyIds = Object.fromEntries(Object.keys(MAP_COUNTIES).map((p) => [p, counties.filter((c) => c.province === p).map((c) => c.id)]))
const cityIds = MAP_CITIES.map((c) => c[0])

/* ---------- «ایرانِ من» ---------- */

test('a place found at the first tap is coloured and rises with repeats: مفرغ, سیم, زر', () => {
  assert.deepEqual([0, 1, SILVER - 1, SILVER, GOLD - 1, GOLD, 50].map(levelOf), [0, 1, 1, 2, 2, 3, 3])
  assert.equal(levelOf(undefined), 0)
  assert.deepEqual([...LEVEL_FA], ['', 'مفرغ', 'سیم', 'زر'])
  let m = EMPTY_MINE
  for (let i = 0; i < GOLD; i++) m = found(m, { type: 'province', slug: 'fars' })
  m = found(m, { type: 'county', slug: 'c:fars:شیراز' })
  assert.equal(levelOf(m.p.fars), 3); assert.equal(levelOf(m.c['c:fars:شیراز']), 1)
  // a city, a town or a village leaves the map as it is
  assert.equal(found(m, { type: 'city', slug: 'shiraz' }), m)
  assert.equal(found(m, { type: 'village', slug: 'v:x' }), m)
  // the empty value was never touched, and a count stops growing
  assert.deepEqual(EMPTY_MINE, { v: 1, p: {}, c: {}, best: {} })
  for (let i = 0; i < 200; i++) m = found(m, { type: 'province', slug: 'fars' })
  assert.equal(m.p.fars, 99)
})

test('the count of the personal map: 31 provinces and 478 counties', () => {
  const p = progress(EMPTY_MINE, slugs, ids)
  assert.deepEqual(p, { provinces: 0, provinceTotal: 31, counties: 0, countyTotal: 478 })
  let m = found(found(EMPTY_MINE, { type: 'province', slug: 'yazd' }), { type: 'province', slug: 'yazd' })
  m = found(m, { type: 'county', slug: ids.fars[0] })
  assert.deepEqual(progress(m, slugs, ids), { provinces: 1, provinceTotal: 31, counties: 1, countyTotal: 478 })
})

test('what is stored is cleaned before it is trusted', () => {
  assert.deepEqual(readMine(null), EMPTY_MINE)
  assert.deepEqual(readMine('x'), EMPTY_MINE)
  assert.deepEqual(readMine({ p: [1, 2], c: 'no', best: 7 }), EMPTY_MINE)
  const m = readMine({ v: 9, p: { fars: 2.7, yazd: -1, qom: 'x', ilam: 1e9, [`${'a'.repeat(90)}`]: 3 }, c: { 'c:fars:شیراز': 1 }, best: { mix: 8 }, extra: true })
  assert.deepEqual(m, { v: 1, p: { fars: 2, ilam: 99 }, c: { 'c:fars:شیراز': 1 }, best: { mix: 8 } })
})

test('the record of a kind of round is kept, and only a better score is a new one', () => {
  const a = scored(EMPTY_MINE, 'mix', 6)
  assert.deepEqual([a.record, a.best, a.mine.best.mix], [true, 6, 6])
  const b = scored(a.mine, 'mix', 6)
  assert.deepEqual([b.record, b.best], [false, 6]); assert.equal(b.mine, a.mine)
  assert.deepEqual([scored(a.mine, 'mix', 9).record, scored(a.mine, 'county', 2).best], [true, 2])
  // a round with nothing right is no record
  assert.equal(scored(EMPTY_MINE, 'city', 0).record, false)
})

test('the nearest goal: the province with the fewest counties left, or the provinces themselves', () => {
  assert.equal(nearestGoal(EMPTY_MINE, slugs, ids), null)
  const fars = ids.fars
  let m: Mine = EMPTY_MINE
  for (const c of fars.slice(3)) m = found(m, { type: 'county', slug: c })
  assert.deepEqual(nearestGoal(m, slugs, ids), { kind: 'county', province: 'fars', left: 3 })
  // one county of another province does not beat it
  m = found(m, { type: 'county', slug: ids.yazd[0] })
  assert.deepEqual(nearestGoal(m, slugs, ids), { kind: 'county', province: 'fars', left: 3 })
  // two provinces left are nearer than three counties
  for (const p of slugs.slice(2)) m = found(m, { type: 'province', slug: p })
  assert.deepEqual(nearestGoal(m, slugs, ids), { kind: 'province', left: 2 })
  // all done: nothing to say
  let all: Mine = EMPTY_MINE
  for (const p of slugs) all = found(all, { type: 'province', slug: p })
  for (const c of Object.values(ids).flat()) all = found(all, { type: 'county', slug: c })
  assert.equal(nearestGoal(all, slugs, ids), null)
})

test('«این بخش را قوی کن»: first the provinces found least, then the weakest province by its counties', () => {
  const first = weakest(EMPTY_MINE, slugs, ids, ROUNDS, MIN_CHOICES)
  assert.equal(first.province, undefined); assert.equal(first.questions.length, ROUNDS)
  assert.ok(first.questions.every((q) => q.type === 'province'))
  let m: Mine = EMPTY_MINE
  for (const p of slugs.slice(0, 28)) m = found(m, { type: 'province', slug: p })
  const three = weakest(m, slugs, ids, ROUNDS, MIN_CHOICES).questions
  assert.deepEqual(three.slice(0, 3).map((q) => q.slug).sort(), slugs.slice(28).sort())
  // every province coloured: now the counties, in the province where the fewest are coloured
  for (const p of slugs.slice(28)) m = found(m, { type: 'province', slug: p })
  for (const [p, list] of Object.entries(ids)) if (p !== 'kerman') for (const c of list) m = found(m, { type: 'county', slug: c })
  m = found(m, { type: 'county', slug: ids.kerman[0] })
  const w = weakest(m, slugs, ids, ROUNDS, MIN_CHOICES)
  assert.equal(w.province, 'kerman'); assert.equal(w.questions.length, Math.min(ROUNDS, ids.kerman.length))
  assert.ok(w.questions.every((q) => q.type === 'county' && q.slug.startsWith('c:kerman:')))
  assert.ok(!w.questions.slice(0, ROUNDS - 1).some((q) => q.slug === ids.kerman[0]), 'the one already found comes last, if at all')
  // without the county list (not loaded yet) it falls back to provinces
  assert.ok(weakest(m, slugs, {}, ROUNDS, MIN_CHOICES).questions.every((q) => q.type === 'province'))
})

/* ---------- the make-up round ---------- */

const big = bigPlaces(MAP_CITIES)
const spots: Spots = {
  province: slugs.map((s) => ({ id: s, x: PROVINCE_SHAPES[s].at[0], y: PROVINCE_SHAPES[s].at[1], province: s })),
  city: big, county: counties, town: [], village: [],
}

test('the make-up round holds every missed place and fills up with their neighbours', () => {
  const missed: Question[] = [{ type: 'province', slug: 'gilan' }, { type: 'city', slug: 'shiraz' }, { type: 'county', slug: ids.yazd[0] }]
  const round = makeupRound(missed, spots, ROUNDS, mulberry32(4))
  assert.equal(round.length, ROUNDS)
  assert.equal(new Set(round.map((q) => `${q.type}:${q.slug}`)).size, ROUNDS)
  for (const q of missed) assert.ok(round.some((r) => r.type === q.type && r.slug === q.slug))
  // a county's neighbours are of its own province; a province's neighbours are near it
  for (const q of round.filter((r) => r.type === 'county')) assert.ok(q.slug.startsWith('c:yazd:'))
  const near = round.filter((r) => r.type === 'province' && r.slug !== 'gilan').map((r) => r.slug)
  assert.ok(near.length >= 1 && near.every((s) => ['mazandaran', 'qazvin', 'zanjan', 'ardabil', 'alborz', 'tehran'].includes(s)), near.join())
})

test('the make-up round: one miss still gives a full round, an invented name is left out, nothing missed gives nothing', () => {
  const one = makeupRound([{ type: 'city', slug: 'tabriz' }], spots, ROUNDS, mulberry32(1))
  assert.equal(one.length, ROUNDS); assert.ok(one.every((q) => q.type === 'city')); assert.ok(one.some((q) => q.slug === 'tabriz'))
  assert.deepEqual(makeupRound([], spots, ROUNDS), [])
  assert.deepEqual(makeupRound([{ type: 'city', slug: 'tehran', fake: 'پشمک‌آباد' }], spots, ROUNDS), [])
  // more misses than the round holds: the first ten stand
  const many = big.slice(0, 14).map((c): Question => ({ type: 'city', slug: c.id }))
  assert.deepEqual(makeupRound(many, spots, ROUNDS, mulberry32(2)).map((q) => q.slug).sort(), many.slice(0, ROUNDS).map((q) => q.slug).sort())
  // the missed ones are not simply first
  const orders = new Set([1, 2, 3, 4, 5].map((s) => makeupRound([{ type: 'city', slug: 'tabriz' }], spots, ROUNDS, mulberry32(s)).findIndex((q) => q.slug === 'tabriz')))
  assert.ok(orders.size > 1)
})

/* ---------- the ten of the day and a friend's round ---------- */

test('the ten questions of a day are the same for everyone and differ from day to day', () => {
  const day = tehranDaySeed(new Date('2026-12-31T08:00:00Z'))
  assert.equal(day, 20261231)
  // 20:30 UTC is already the next day in Tehran
  assert.equal(tehranDaySeed(new Date('2026-12-31T20:31:00Z')), 20270101)
  const a = seededRound(day, slugs, cityIds), b = seededRound(day, slugs, cityIds)
  assert.deepEqual(a, b)
  assert.equal(a.length, ROUNDS)
  assert.equal(a.filter((q) => q.type === 'province').length, 5); assert.equal(a.filter((q) => q.type === 'city').length, 5)
  assert.equal(new Set(a.map((q) => q.slug)).size, ROUNDS)
  assert.notDeepEqual(seededRound(day + 1, slugs, cityIds), a)
  const year = new Set<string>()
  for (let d = 0; d < 60; d++) year.add(seededRound(20270101 + d, slugs, cityIds).map((q) => q.slug).join())
  assert.equal(year.size, 60)
})

test('a seed and a result from a link are taken only when they are well formed', () => {
  assert.equal(parseSeed('20261231'), 20261231)
  assert.equal(parseSeed(String(MAX_SEED)), MAX_SEED)
  for (const bad of [null, undefined, '', '0', '-5', '1.5', 'abc', '12345678901', String(MAX_SEED + 1), '1e5', ' 12']) assert.equal(parseSeed(bad), null, String(bad))
  assert.deepEqual(parseBits('1010000001', 10), [true, false, true, false, false, false, false, false, false, true])
  for (const bad of [null, '', '101', '10100000012', '101000000x', '2222222222']) assert.equal(parseBits(bad, 10), null, String(bad))
  const r = [true, true, false, true, false, true, true, true, false, true]
  assert.deepEqual(parseBits(toBits(r), 10), r)
})

test('the share text of a round shows how it went and names no place', () => {
  const r = [true, false, true, true, true, false, true, true, true, true]
  assert.equal(squares(r), '🟩🟥🟩🟩🟩🟥🟩🟩🟩🟩')
  assert.ok(!/[\u0600-\u06ff]/.test(squares(r)))
})

test('two results of the same round are compared', () => {
  const t = (n: number) => Array.from({ length: 10 }, (_, i) => i < n)
  assert.deepEqual(compare(t(8), t(6)), { me: 8, them: 6, verdict: 'won' })
  assert.deepEqual(compare(t(3), t(6)), { me: 3, them: 6, verdict: 'lost' })
  assert.deepEqual(compare(t(5), t(5)), { me: 5, them: 5, verdict: 'tie' })
})

/* ---------- the fact line ---------- */

test('every province has a line of its own page, and a city only when its page lists a heritage record', () => {
  for (const p of provinces) {
    const line = PROVINCE_FACTS[p.slug]
    assert.ok(line && line.length > 15, p.slug)
    // the line is the first note of the province's page, or its census figure: nothing else
    assert.ok(line === p.notes[0] || (p.notes.length === 0 && line.startsWith('در سرشماری ۱۳۹۵، استان ') && line.includes(p.name)), p.slug)
  }
  const known = new Set([...MAP_CITIES.map((c) => c[0]), ...Object.values(MAP_COUNTIES).flat().map((c) => c[0])])
  assert.ok(Object.keys(CITY_FACTS).length > 200)
  for (const [slug, [n, site]] of Object.entries(CITY_FACTS)) { assert.ok(known.has(slug), slug); assert.ok(Number.isInteger(n) && n >= 1 && site.length > 1, slug) }
})

test('the fact line names the place, and a place without a record gets none', () => {
  const p = factLine({ type: 'province', slug: 'tehran' }, 'تهران', undefined, { PROVINCE_FACTS, CITY_FACTS })
  assert.deepEqual(p, { text: `استان تهران: ${PROVINCE_FACTS.tehran}`, href: '/province/tehran' })
  const c = factLine({ type: 'city', slug: 'shiraz' }, 'شیراز', 'shiraz', { PROVINCE_FACTS, CITY_FACTS })!
  assert.equal(c.href, '/city/shiraz')
  assert.match(c.text, /^شیراز: در این شهر و پیرامونش [۰-۹]+ اثر ثبت ملی می‌شناسیم، مانند «.+»\.$/)
  // a county is told by its centre's page
  const county = counties.find((x) => x.slug && CITY_FACTS[x.slug] && x.centre !== x.county)!
  const told = factLine({ type: 'county', slug: county.id }, county.centre!, county.slug, { PROVINCE_FACTS, CITY_FACTS })!
  assert.ok(told.text.startsWith(`${county.centre}: `)); assert.equal(told.href, `/city/${county.slug}`)
  assert.equal(factLine({ type: 'city', slug: 'nowhere' }, 'هیچ', 'nowhere', { PROVINCE_FACTS, CITY_FACTS }), null)
  assert.equal(factLine({ type: 'village', slug: 'v:x' }, 'ده', undefined, { PROVINCE_FACTS, CITY_FACTS }), null)
  assert.equal(factLine({ type: 'city', slug: 'tehran', fake: 'پشمک‌آباد' }, 'پشمک‌آباد', 'tehran', { PROVINCE_FACTS, CITY_FACTS }), null)
  // one record reads as one
  assert.match(factLine({ type: 'city', slug: 'x' }, 'ایکس', 'x', { PROVINCE_FACTS, CITY_FACTS: { x: [1, 'پل کهنه'] } })!.text, /^ایکس: «پل کهنه» در این شهر یا پیرامونش، در فهرست آثار ملی ایران ثبت شده است\.$/)
})
