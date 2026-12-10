import assert from 'node:assert/strict'
import { test } from 'node:test'
import { dynasties } from '../../data/dynasties'
import { featuredKings } from '../../data/featured'
import { RULER_WIKIDATA } from '../../data/following'
import { notables, type Notable } from '../../data/notables'
import type { DayEntry } from '../../lib/daily/types'
import { anniversaryIndex, buildIndex } from './anniversaries'

const entry = (over: Partial<DayEntry> & Pick<DayEntry, 'id' | 'href'>): DayEntry => ({
  y: 1925, m: 12, d: 15, when: '۱۵ دسامبر ۱۹۲۵', exactDay: true, title: 'رویداد', kind: 'event', page: 'صفحه', sources: [{ title: 'منبع', url: 'https://example.org' }], ...over,
})
const person = (over: Partial<Notable> & Pick<Notable, 'q' | 'kind'>): Notable => ({ y: 1878, m: 3, d: 15, name: 'نام', article: 'مقاله', links: 50, ...over })

test('a dossier entry belongs to the page that tells it: a ruler or an event page', () => {
  const idx = buildIndex([
    entry({ id: 'reza-shah:a', href: '/king/reza-shah#reign', title: 'تاج‌گذاری' }),
    entry({ id: 'mashruteh:b', href: '/event/mashruteh', page: 'انقلاب مشروطه', m: 8, d: 5, y: 1906 }),
    entry({ id: 'x:c', href: '/timeline' }),
  ], [], {})
  assert.deepEqual(idx.of('king:reza-shah').map((a) => a.id), ['d:reza-shah:a'])
  assert.deepEqual(idx.of('event:mashruteh').map((a) => a.title), ['رویداد'])
  assert.deepEqual([...idx.events], [['mashruteh', 'انقلاب مشروطه']])
  assert.equal(idx.all.length, 2, '/timeline is no followable page')
})

test('a ruler gets Wikidata births and deaths only through its own mapped item, never by name', () => {
  const idx = buildIndex([], [
    person({ q: 'Q1', kind: 'birth', name: 'رضاشاه' }),
    person({ q: 'Q2', kind: 'birth', name: 'رضاشاه پهلوی', y: 1900 }),
    person({ q: 'Q1', kind: 'event' }),
  ], { 'reza-shah': 'Q1' })
  const days = idx.of('king:reza-shah')
  assert.deepEqual(days.map((a) => a.id), ['wd:Q1:birth'])
  assert.equal(days[0].title, 'زادروز رضاشاه پهلوی', 'under the dossier’s name, not the Wikidata label')
  assert.equal(days[0].href, '/king/reza-shah')
  assert.deepEqual(days[0].sources.map((s) => s.title), ['ویکی‌داده', 'ویکی‌پدیای فارسی: مقاله'])
  assert.match(days[0].sources[0].url!, /^https:\/\/www\.wikidata\.org\/wiki\/Q1$/)
})

test('a day the dossier already tells is not repeated from Wikidata', () => {
  const idx = buildIndex([entry({ id: 'reza-shah:born', href: '/king/reza-shah', y: 1878, m: 3, d: 15, title: 'تولد' })], [person({ q: 'Q1', kind: 'birth' })], { 'reza-shah': 'Q1' })
  assert.deepEqual(idx.of('king:reza-shah').map((a) => a.id), ['d:reza-shah:born'])
})

test('a dynasty brings its rulers’ days, a place those of the rulers it names, once each, in calendar order', () => {
  const idx = buildIndex([
    entry({ id: 'reza-shah:a', href: '/king/reza-shah', m: 2, d: 21 }),
    entry({ id: 'mohammad-reza-shah:b', href: '/king/mohammad-reza-shah', m: 1, d: 16 }),
    entry({ id: 'darius-i:c', href: '/king/darius-i', m: 9, d: 29, y: -522 }),
  ], [], {})
  assert.deepEqual(idx.of('dynasty:pahlavis').map((a) => a.id), ['d:mohammad-reza-shah:b', 'd:reza-shah:a'])
  assert.deepEqual(idx.of('place:bisotun').map((a) => a.id), ['d:darius-i:c'])
})

test('a province brings the dated entries that name one of its cities as a whole word', () => {
  const idx = buildIndex([
    entry({ id: 'e:1', href: '/event/mashruteh', title: 'تحصن در تهران' }),
    entry({ id: 'e:2', href: '/event/mashruteh', title: 'تهرانی‌ها' }),
    entry({ id: 'e:3', href: '/event/mashruteh', title: 'بست', body: 'در شیراز، بازار بسته شد' }),
  ], [], {})
  assert.deepEqual(idx.of('province:tehran').map((a) => a.id), ['d:e:1'])
  assert.deepEqual(idx.of('province:fars').map((a) => a.id), ['d:e:3'])
})

test('an unknown key has no days, never an error', () => {
  assert.deepEqual(buildIndex([], [], {}).of('king:nobody'), [])
})

test('the real data: every day is exact, sourced and on a real page; ids are unique', () => {
  const idx = anniversaryIndex()
  assert.ok(idx.all.length >= 100, `${idx.all.length} days`)
  assert.equal(new Set(idx.all.map((a) => a.id)).size, idx.all.length)
  for (const a of idx.all) {
    assert.ok(Number.isInteger(a.y) && a.y !== 0, a.id)
    assert.ok(a.m >= 1 && a.m <= 12 && a.d >= 1 && a.d <= 31, a.id)
    assert.ok(a.sources.length > 0, `${a.id} has a source`)
    assert.match(a.href, /^\/(king|event)\/[a-z0-9-]+(#.*)?$/, a.id)
    assert.ok(a.title.trim() && a.when.trim(), a.id)
  }
  assert.ok(idx.of('king:mohammad-reza-shah').some((a) => a.id.startsWith('wd:')), 'Wikidata births and deaths reach a featured ruler')
  assert.ok(idx.of('dynasty:pahlavis').length >= idx.of('king:reza-shah').length)
})

test('the ruler → Wikidata map names featured rulers only, each item once, each with a cited Wikipedia article', () => {
  const qs = Object.values(RULER_WIKIDATA)
  assert.ok(qs.length >= 50)
  assert.equal(new Set(qs).size, qs.length)
  const rulers = new Set(dynasties.flatMap((d) => d.rulers.map((r) => r.id)))
  for (const [slug, q] of Object.entries(RULER_WIKIDATA)) {
    assert.match(q, /^Q[1-9]\d*$/, slug)
    assert.ok(rulers.has(slug), `${slug} is a ruler`)
    assert.match(Object.values(featuredKings).find((k) => k.slug === slug)?.wikipedia ?? '', /^https:\/\/en\.wikipedia\.org\/wiki\//, `${slug} cites its article`)
  }
  // the notables a mapped item brings are people, never events
  const mapped = new Set(qs)
  assert.ok(notables.filter((n) => mapped.has(n.q)).every((n) => n.kind !== 'event'))
})
