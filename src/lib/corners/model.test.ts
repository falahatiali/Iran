import assert from 'node:assert/strict'
import { test } from 'node:test'
import index from '../../data/cities/generated/index.json'
import type { CityIndexRow } from '../city/search'
import {
  cornersOf, cornersText, decodeCorners, distanceKm, encodeCorners, factsOf, isCornersSize, kicker, pickFindings, placeOf, rolesText, SAMPLE, SLOT_COUNT, summarize, summaryLines,
  type DigFind, type Picks, type Town,
} from './model'

const rows = index.cities as CityIndexRow[]
const places = rows.map(placeOf).filter((p) => p !== null)
const ids = new Set(places.map((p) => p.id))
const placeBy = (slug: string) => places.find((p) => p.slug === slug)!
const townOf = (slug: string, extra: Partial<Town> = {}): Town => ({ ...placeBy(slug), oldest: null, notable: null, ...extra })

test('a code holds four slots in order, empty ones as «-»', () => {
  assert.equal(encodeCorners([182394, null, null, 3616]), 'a_3wqi_-_-_2sg')
  assert.equal(encodeCorners([3616, 3616, 3616, 3616]), 'a_2sg_2sg_2sg_2sg')
  assert.equal(SLOT_COUNT, 4)
})

test('a code reads back as the picks it was made from', () => {
  const known = () => true
  for (const picks of [[3616, null, null, null], [null, null, null, 182394], [80053, 6397066, 121157, 154814], [3616, 3616, 3616, 3616]] as Picks[]) {
    assert.deepEqual(decodeCorners(encodeCorners(picks), known), picks)
  }
})

test('a code that is not ours is refused', () => {
  const known = () => true
  const bad: unknown[] = [
    undefined, null, 5, '', 'a', 'a_-_-_-_-', 'b_2sg_-_-_-', 'a_2sg_-_-', 'a_2sg_-_-_-_-', 'a_2IG_-_-_-', 'a_02sg_-_-_-', 'a_0_-_-_-', 'a__-_-_-',
    'a_2sg_-_-_zzzzzzz', 'a_2sg_-_-_-?', 'a_2sg-_-_-_-', ` a_2sg_-_-_-`, 'a_2sg_-_-_-'.repeat(5),
  ]
  for (const code of bad) assert.equal(decodeCorners(code, known), null, String(code))
  assert.deepEqual(decodeCorners('a_2sg_-_-_-', known), [3616, null, null, null], 'the control: a good one reads')
})

test('a town the index does not know is refused', () => {
  const known = (id: number) => id === 3616
  assert.deepEqual(decodeCorners('a_2sg_-_-_-', known), [3616, null, null, null])
  assert.equal(decodeCorners('a_2sg_3wqi_-_-', known), null)
})

test('every town of the index can be picked and read back, in at most six letters', () => {
  assert.ok(places.length > 1200)
  for (const p of places) {
    const code = encodeCorners([p.id, null, null, null])
    assert.ok(p.id.toString(36).length <= 6, p.slug)
    assert.deepEqual(decodeCorners(code, (id) => ids.has(id)), [p.id, null, null, null], p.slug)
  }
})

test('the sample is four towns of the index', () => {
  for (const id of SAMPLE) assert.ok(ids.has(id), String(id))
  assert.equal(new Set(SAMPLE).size, 4)
})

test('a town without coordinates cannot be pinned, so it is not a place', () => {
  assert.ok(rows.some((r) => r[5] === null), 'the index still has towns without coordinates')
  assert.equal(placeOf(['x', 'ایکس', 'X', null, 1, null, null, null, 0]), null)
  assert.deepEqual(placeOf(['x', 'ایکس', 'X', 'fars', 1, 30, 50, 100, 2]), { id: 1, slug: 'x', name: 'ایکس', province: 'fars', lat: 30, lon: 50, pop: 100, sites: 2 })
})

const find = (period: DigFind['period'], title: string, extra: Partial<DigFind> = {}): DigFind => ({ period, title, when: 'سال', type: 'building', verified: true, ...extra })

test('the oldest find is the one in the deepest dated layer; an undated find is never the oldest', () => {
  const r = pickFindings([find('qajar', 'الف'), find('sasanian', 'ب'), find('unknown', 'پ'), find('safavid', 'ت'), find('sasanian', 'ث')])
  assert.equal(r.oldest?.title, 'ب')
  assert.equal(pickFindings([find('unknown', 'الف')]).oldest, null)
  assert.equal(pickFindings([]).oldest, null)
})

test('an unverified find is not read', () => {
  assert.equal(pickFindings([find('achaemenid', 'الف', { verified: false })]).oldest, null)
})

test('the notable find is the first event of the timeline other than the oldest', () => {
  const r = pickFindings([find('achaemenid', 'الف', { type: 'event' }), find('safavid', 'ب'), find('safavid', 'پ', { type: 'event', when: '۱۵۰۱ م' })])
  assert.equal(r.oldest?.title, 'الف')
  assert.deepEqual(r.notable, { period: 'safavid', title: 'پ', when: '۱۵۰۱ م' })
  assert.equal(pickFindings([find('safavid', 'الف', { type: 'event' })]).notable, null, 'the only event is already the oldest')
})

test('a town picked twice is one corner with two roles, in order of first pick', () => {
  const a = townOf('yazd'), b = townOf('tabriz')
  const towns = new Map([[a.id, a], [b.id, b]])
  const corners = cornersOf([b.id, a.id, null, b.id], towns)
  assert.deepEqual(corners.map((c) => [c.town.slug, c.roles]), [['tabriz', [0, 3]], ['yazd', [1]]])
  assert.equal(rolesText(corners[0].roles), 'پدرِ پدر و مادرِ مادر')
  assert.deepEqual(cornersOf([123, null, null, null], towns), [], 'an unresolved id is left out')
})

test('a town says at most three things, all from its data, and less when the data is thin', () => {
  const full = townOf('yazd', { pop: 529673, oldest: { period: 'sasanian', title: 'قلعه', when: 'ساسانی' }, notable: { period: 'safavid', title: 'یزد پایتخت', when: '۱۵۰۱ م' } })
  assert.deepEqual(factsOf(full), [
    { label: 'جمعیت', value: '۵۲۹٬۶۷۳ نفر' },
    { label: 'کهن‌ترین لایهٔ ثبت‌شده', value: 'ساسانی، «قلعه»' },
    { label: 'در گاه‌شمار سایت', value: '«یزد پایتخت» (۱۵۰۱ م)' },
  ])
  const sites = factsOf(townOf('yazd', { pop: null, sites: 34 }))
  assert.deepEqual(sites, [{ label: 'آثار ثبت‌شده', value: '۳۴ اثر در فهرست آثار ملی ایران' }])
  assert.deepEqual(factsOf(townOf('yazd', { pop: null, sites: 0 })), [])
})

test('the distance is the great circle: Tehran to Shiraz is about 680 km, a town to itself is none', () => {
  const km = distanceKm(placeBy('tehran'), placeBy('shiraz'))
  assert.ok(km > 670 && km < 690, String(km))
  assert.equal(distanceKm(placeBy('yazd'), placeBy('yazd')), 0)
})

test('the summary counts provinces, finds the farthest pair, and names the oldest town only when one holds it', () => {
  const tabriz = townOf('tabriz', { oldest: { period: 'safavid', title: 'الف', when: '' } })
  const bandar = townOf('bandar-abbas')
  const shiraz = townOf('shiraz', { oldest: { period: 'achaemenid', title: 'ب', when: '' } })
  const s = summarize([tabriz, bandar, shiraz])
  assert.equal(s.places, 3)
  assert.equal(s.provinces, 3)
  assert.deepEqual([s.farthest?.a.slug, s.farthest?.b.slug], ['tabriz', 'bandar-abbas'])
  assert.ok(s.farthest!.km > 1500 && s.farthest!.km < 1560, String(s.farthest!.km))
  assert.equal(s.farthest!.km, Math.round(s.farthest!.km))
  assert.equal(s.oldest?.slug, 'shiraz')
  // a tie is no claim, and one dated town is no comparison
  assert.equal(summarize([tabriz, townOf('rasht', { oldest: tabriz.oldest })]).oldest, null)
  assert.equal(summarize([shiraz, bandar]).oldest, null)
})

test('one town alone has no distance, and two provinces are counted once', () => {
  const one = summarize([townOf('yazd')])
  assert.equal(one.farthest, null)
  assert.equal(one.provinces, 1)
  assert.equal(summarize([townOf('yazd'), { ...townOf('abarkuh'), province: 'yazd' }]).provinces, 1)
  assert.equal(summarize([{ ...townOf('yazd'), province: null }]).provinces, 0)
})

test('the lines under the map are only those the data supports', () => {
  const s = summarize([townOf('tabriz', { oldest: { period: 'safavid', title: 'الف', when: '' } }), townOf('shiraz', { oldest: { period: 'achaemenid', title: 'ب', when: '' } })])
  const lines = summaryLines(s)
  assert.equal(lines.length, 3)
  assert.equal(lines[0], '۲ جا در ۲ استان')
  assert.match(lines[1], /^فاصلهٔ هوایی دورترین دو جا: حدود [۰-۹٬]+ کیلومتر$/)
  assert.equal(lines[2], 'کهن‌ترین لایهٔ ثبت‌شده در شیراز است: هخامنشی')
  assert.deepEqual(summaryLines(summarize([{ ...townOf('yazd'), province: null }])), [])
})

test('the words that travel with the page', () => {
  const t = [townOf('tabriz'), townOf('shiraz')]
  const corners = cornersOf([t[0].id, t[1].id, null, null], new Map(t.map((x) => [x.id, x])))
  const s = summarize(t)
  assert.match(cornersText(corners, s), /^چهار گوشهٔ خانوادهٔ من: تبریز، شیراز\. ۲ جا در ۲ استان\. چهار گوشهٔ تو کجاست؟$/)
  assert.equal(kicker(s), 'دو جا، یک گره')
})

test('card sizes are the share sizes', () => {
  assert.ok(isCornersSize('story') && isCornersSize('wide'))
  assert.ok(!isCornersSize('huge') && !isCornersSize(undefined))
})
