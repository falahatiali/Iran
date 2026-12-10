import assert from 'node:assert/strict'
import test from 'node:test'
import { NAMESPACED, cleanNotables, parseWikidataDay, type RawRow } from './build'
import { articleUrl, notables, notablesOn, wikidataUrl } from '.'

const row = (o: Partial<RawRow>): RawRow => ({ item: 'http://www.wikidata.org/entity/Q1', label: 'نام', desc: 'شاعر ایرانی', kind: 'birth', time: '1950-03-21T00:00:00Z', links: 10, fa: 'نام', ...o })

test('Wikidata days: proleptic Gregorian, astronomical years turned into BCE years like the rest of the site', () => {
  assert.deepEqual(parseWikidataDay('1950-03-21T00:00:00Z'), [1950, 3, 21])
  assert.deepEqual(parseWikidataDay('+1950-03-21T00:00:00Z'), [1950, 3, 21])
  assert.deepEqual(parseWikidataDay('-0329-01-15T00:00:00Z'), [-330, 1, 15])
  assert.deepEqual(parseWikidataDay('0000-06-01T00:00:00Z'), [-1, 6, 1])
  assert.equal(parseWikidataDay('1950-13-01T00:00:00Z'), null)
  assert.equal(parseWikidataDay('soon'), null)
})

test('cleaning: two different dates are left out, duplicates merged, never-named names dropped, the site\'s spelling kept', () => {
  const out = cleanNotables([
    row({}),
    row({}), // the same statement twice (two citizenships): one entry
    row({ item: 'http://www.wikidata.org/entity/Q2', time: '1900-01-01T00:00:00Z' }),
    row({ item: 'http://www.wikidata.org/entity/Q2', time: '1900-01-02T00:00:00Z' }), // conflicting: dropped
    row({ item: 'http://www.wikidata.org/entity/Q3', label: '\u062c\u0646\u062a\u200c\u062e\u0648\u0627\u0647' }),
    row({ item: 'http://www.wikidata.org/entity/Q334871', label: 'رضا پهلوی', time: '1960-10-31T00:00:00Z', links: 60 }),
    row({ item: 'http://www.wikidata.org/entity/Q4', kind: 'event', label: 'نبرد', desc: 'جاذبهٔ طبیعی' }),
    row({ item: 'http://www.wikidata.org/entity/Q5', time: '2999-01-01T00:00:00Z' }),
    row({ item: 'http://www.wikidata.org/entity/Q6', label: '\u0639\u0644\u064A \u0643\u0631\u06CC\u0645\u06CC', desc: 'شاعر ، نویسنده', time: '1950-03-22T00:00:00Z' }),
    row({ item: 'not-an-item' }),
  ], 2026)
  assert.deepEqual(out.map((n) => n.q), ['Q1', 'Q4', 'Q6', 'Q334871'])
  assert.deepEqual([out[2].name, out[2].about], ['علی کریمی', 'شاعر، نویسنده'], 'Persian yeh and kaf, no space before «،»')
  assert.equal(out.find((n) => n.q === 'Q334871')!.name, 'شاهزاده رضا پهلوی')
  assert.equal(out.find((n) => n.q === 'Q4')!.about, undefined, 'an event keeps no Wikidata description')
})

test('the built data: valid days, a Persian name and article for each, no never-named name, every day of the year covered', () => {
  assert.ok(notables.length > 3000, `only ${notables.length}`)
  const never = /\u062c\u0646\u062a[\s\u200c]*\u062e\u0648\u0627\u0647|jannat\s*khah/i
  const ids = new Set<string>()
  for (const n of notables) {
    assert.match(n.q, /^Q\d+$/)
    assert.ok(['birth', 'death', 'event'].includes(n.kind))
    const max = new Date(Date.UTC(2000, n.m, 0)).getUTCDate()
    assert.ok(n.m >= 1 && n.m <= 12 && n.d >= 1 && n.d <= max, `${n.q} ${n.m}-${n.d}`)
    assert.ok(n.y !== 0 && n.y <= new Date().getUTCFullYear())
    assert.ok(n.name.trim() && n.article.trim())
    assert.ok(![n.name, n.about ?? '', n.article].some((s) => never.test(s)), n.q)
    assert.ok(!/<|>|https?:/.test(n.name + (n.about ?? '')), n.q)
    const k = `${n.q}:${n.kind}`
    assert.ok(!ids.has(k), `duplicate ${k}`)
    ids.add(k)
  }
  for (let m = 1; m <= 12; m++) for (let d = 1; d <= new Date(Date.UTC(2000, m, 0)).getUTCDate(); d++) {
    assert.ok(notablesOn(m, d).length > 0 || (m === 2 && d === 29), `${m}-${d} has no notable`)
  }
  const crownPrince = notables.find((n) => n.q === 'Q334871')
  if (crownPrince) assert.equal(crownPrince.name, 'شاهزاده رضا پهلوی')
})

test('a day\'s notables: most notable first; the source links are the Wikipedia article and the Wikidata item', () => {
  const day = notablesOn(10, 26)
  for (let i = 1; i < day.length; i++) assert.ok(day[i - 1].links >= day[i].links)
  assert.equal(articleUrl({ article: 'محمدرضا پهلوی' }), 'https://fa.wikipedia.org/wiki/%D9%85%D8%AD%D9%85%D8%AF%D8%B1%D8%B6%D8%A7_%D9%BE%D9%87%D9%84%D9%88%DB%8C')
  assert.equal(wikidataUrl({ q: 'Q1' }), 'https://www.wikidata.org/wiki/Q1')
})

test('a Wikipedia project page is never a notable: the build drops it, and none is in the data', () => {
  const out = cleanNotables([row({ item: 'http://www.wikidata.org/entity/Q9', kind: 'event', label: 'مسابقه', fa: 'ویکی\u200cپدیا:مسابقه مقاله\u200cنویسی' })], 2026)
  assert.deepEqual(out, [])
  assert.deepEqual(notables.filter((n) => NAMESPACED.test(n.article)).map((n) => n.q), [])
})
