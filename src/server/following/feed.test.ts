import assert from 'node:assert/strict'
import { test } from 'node:test'
import { anniversaryIndex } from './anniversaries'
import { followCatalog } from './catalog'
import { anniversaryEvent, anniversaryFeed, feedKeys } from './feed'

const deps = { catalog: followCatalog(), index: anniversaryIndex(), siteUrl: 'https://iiraan.com', now: new Date(Date.UTC(2026, 11, 10)) }
const unfold = (ics: string) => ics.replace(/\r\n /g, '').split('\r\n')
const events = (ics: string) => unfold(ics).filter((l) => l === 'BEGIN:VEVENT').length
const uids = (ics: string) => unfold(ics).filter((l) => l.startsWith('UID:'))

test('no list: the whole calendar, every day once', () => {
  const ics = anniversaryFeed({}, deps)
  assert.equal(events(ics), deps.index.all.length)
  assert.equal(new Set(uids(ics)).size, uids(ics).length)
  assert.ok(unfold(ics).includes('X-WR-CALNAME:سالگردهای تاریخ ایران'))
})

test('a list: only its days; unknown and malformed keys skipped; nothing valid is an empty, valid calendar', () => {
  assert.deepEqual(feedKeys({ f: 'king:reza-shah~king:nobody~<x>' }, deps.catalog), ['king:reza-shah'])
  assert.equal(feedKeys({}, deps.catalog), null)
  const one = anniversaryFeed({ f: 'king:reza-shah~king:nobody' }, deps)
  assert.equal(events(one), deps.index.of('king:reza-shah').length)
  assert.ok(unfold(one).includes('X-WR-CALNAME:دنبال‌شده‌های من در تاریخ ایران'))
  const none = anniversaryFeed({ f: 'bogus' }, deps)
  assert.equal(events(none), 0)
  assert.ok(none.startsWith('BEGIN:VCALENDAR\r\n') && none.endsWith('END:VCALENDAR\r\n'))
})

test('the same day has the same UID in every feed, so a calendar never shows it twice', () => {
  const all = new Set(uids(anniversaryFeed({}, deps)))
  for (const u of uids(anniversaryFeed({ f: 'dynasty:pahlavis~event:dey-1404' }, deps))) assert.ok(all.has(u), u)
})

test('an event: the title and its page, the date as the source writes it, the page link and the sources', () => {
  const e = anniversaryEvent({ id: 'd:reza-shah:x', y: 1936, m: 1, d: 8, when: '۸ ژانویهٔ ۱۹۳۶', title: 'کشف حجاب', href: '/king/reza-shah', page: 'رضاشاه پهلوی', sources: [{ title: 'Iranica', url: 'https://iranicaonline.org/x' }, { title: 'کتاب' }] }, 'https://iiraan.com')
  assert.equal(e.uid, 'd:reza-shah:x@iiraan.com')
  assert.equal(e.summary, 'کشف حجاب · رضاشاه پهلوی')
  assert.equal(e.url, 'https://iiraan.com/king/reza-shah')
  assert.equal(e.description, 'تاریخ در منبع: ۸ ژانویهٔ ۱۹۳۶\nدر صفحهٔ «رضاشاه پهلوی»: https://iiraan.com/king/reza-shah\nمنبع: Iranica https://iranicaonline.org/x\nمنبع: کتاب')
  assert.equal(anniversaryEvent({ id: 'wd:Q1:birth', y: 1878, m: 3, d: 15, when: 'w', title: 'زادروز رضاشاه پهلوی', href: '/king/reza-shah', page: 'رضاشاه پهلوی', sources: [] }, 'https://iiraan.com').summary, 'زادروز رضاشاه پهلوی', 'a title naming its page is not repeated')
  assert.match(anniversaryEvent({ id: 'd:a b/ج', y: 1, m: 1, d: 1, when: '', title: '', href: '/', page: '', sources: [] }, 'https://iiraan.com').uid, /^[A-Za-z0-9:._~%-]+@iiraan\.com$/)
})

test('the feed’s own Persian follows the site’s typography', () => {
  const ics = anniversaryFeed({ f: 'king:reza-shah' }, deps)
  const head = unfold(ics).filter((l) => /^X-WR-CAL/.test(l)).join('\n')
  assert.doesNotMatch(head, /[\u064A\u0643]/)
  assert.doesNotMatch(head, /[\u0600-\u06FF] [،؛]/)
})
