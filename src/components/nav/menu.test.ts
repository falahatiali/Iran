import assert from 'node:assert/strict'
import { test } from 'node:test'
import { activeGroup, DYNASTIES_HREF, FA_ABOUT, FA_BAR, footerColumns, groupItems, isActive, isCurrent, MAX_TOP_LEVEL, navFor, sheetSections, type NavGroup } from './menu'
import { EXPLORE_GROUPS } from '../explore/catalog'

/** Groups that fill /explore by themselves (hundreds of pages): the header opens them through «کاوش». */
const HUB_GROUPS = new Set(['treasures', 'play'])
const exploreHrefs = () => EXPLORE_GROUPS.filter((g) => !HUB_GROUPS.has(g.id)).flatMap((g) => g.links.map((l) => l.href))

const groups = (locale: 'fa' | 'en') => navFor(locale).filter((e): e is NavGroup => e.kind === 'group')
const headerHrefs = (locale: 'fa' | 'en') => navFor(locale).flatMap((e) => (e.kind === 'group' ? groupItems(e).map((i) => i.href) : [e.href]))

for (const locale of ['fa', 'en'] as const) {
  test(`the ${locale} header stays short: few top-level entries, the rest in titled sections`, () => {
    const nav = navFor(locale)
    assert.ok(nav.length <= MAX_TOP_LEVEL, `${nav.length} top-level entries`)
    for (const g of groups(locale)) {
      assert.ok(g.sections.length >= 1 && g.sections.length <= 3, `${g.label}: ${g.sections.length} sections`)
      for (const s of g.sections) assert.ok(s.items.length >= 2 && s.items.length <= 10, `${g.label} / ${s.title}: ${s.items.length} items`)
      if (g.sections.length > 1) for (const s of g.sections) assert.ok(s.title, `${g.label}: a section without a title`)
    }
    const hrefs = headerHrefs(locale)
    assert.equal(new Set(hrefs).size, hrefs.length, 'every page appears once')
    for (const h of hrefs) assert.match(h, /^\/[a-z0-9/-]*(#[a-z-]+)?$/)
  })
}

test('the Persian header: امروز and کاروان, three groups with an icon each, and کاوش for the whole list', () => {
  const nav = navFor('fa')
  assert.deepEqual(nav.map((e) => [e.kind, e.label]), [['link', 'امروز'], ['link', 'کاروان'], ['group', 'تاریخ'], ['group', 'فرهنگ و ادب'], ['group', 'من'], ['link', 'کاوش']])
  assert.deepEqual(nav.flatMap((e) => (e.kind === 'link' ? [e.href] : [])), ['/today', '/', '/explore'])
  for (const e of nav) assert.ok(e.icon, `${e.label} has no icon`)
})

test('no door is lost: every page of the /explore catalog is one tap away in the header panels and the phone\'s list', () => {
  const header = new Set([...headerHrefs('fa'), ...FA_ABOUT.items.map((i) => i.href)])
  const sheet = new Set([...sheetSections('fa').flatMap((s) => s.items.map((i) => i.href)), '/today'])
  for (const h of exploreHrefs()) {
    assert.ok(header.has(h), `${h} is not in the header`)
    assert.ok(sheet.has(h), `${h} is not in the phone's list`)
  }
  assert.ok(header.has(DYNASTIES_HREF) && sheet.has(DYNASTIES_HREF), 'the dynasties list')
})

test('a page has one name everywhere: header links carry the catalog\'s labels', async () => {
  const { EXPLORE_GROUPS } = await import('../explore/catalog')
  const label = new Map(EXPLORE_GROUPS.flatMap((g) => g.links).map((l) => [l.href, l.label]))
  for (const g of groups('fa')) for (const i of groupItems(g)) if (label.has(i.href)) assert.equal(i.label, label.get(i.href), i.href)
})

test('the footer keeps every link it had, in four columns', () => {
  const cols = footerColumns()
  assert.deepEqual(cols.map((c) => c.title), ['تاریخ', 'فرهنگ و ادب', 'سفر من', 'هر روز'])
  const hrefs = cols.flatMap((c) => c.items.map((i) => i.href))
  assert.equal(new Set(hrefs).size, hrefs.length, 'a link appears once')
  for (const h of ['/start', '/chistan', '/birthday', '/name', '/journeys', '/provinces', '/library', '/civilizations', '/festivals', '/shahnameh', '/cylinder', '/archives', '/timeline', '/kings', '/property', '/about', '/about#privacy', '/explore', '/today', '/passport', '/quiz']) assert.ok(hrefs.includes(h), h)
})

test('the phone bar: three destinations; «من» is lit on the reader\'s own pages', () => {
  assert.deepEqual(FA_BAR.map((l) => [l.href, l.label]), [['/today', 'امروز'], ['/', 'کاروان'], ['/passport', 'من']])
  const [today, caravan, me] = FA_BAR
  assert.equal(isCurrent(caravan, '/'), true)
  assert.equal(isCurrent(caravan, '/kings'), false)
  assert.equal(isCurrent(today, '/today'), true)
  assert.equal(isCurrent(me, '/passport'), true)
  assert.equal(isCurrent(me, '/birthday/compare'), true)
  assert.equal(isCurrent(me, '/following'), true)
  assert.equal(isCurrent(me, '/me'), true)
  assert.equal(isCurrent(me, '/today'), false)
  assert.equal(isCurrent(me, '/timeline'), false)
})

test('where am I: a page lights its group, also for page families that are not in the lists', () => {
  const fa = navFor('fa')
  assert.equal(activeGroup(fa, '/'), null)
  assert.equal(activeGroup(fa, '/explore'), null, 'the dynasties link is a part of /explore, not a page of «تاریخ»')
  assert.equal(activeGroup(fa, '/today'), null)
  assert.equal(activeGroup(fa, '/timeline'), 'history')
  assert.equal(activeGroup(fa, '/dynasty/achaemenid'), 'history')
  assert.equal(activeGroup(fa, '/king/cyrus-ii'), 'history')
  assert.equal(activeGroup(fa, '/event/mashruteh'), 'history')
  assert.equal(activeGroup(fa, '/era/ancient'), 'history')
  assert.equal(activeGroup(fa, '/library/hafez/ghazal/12'), 'culture')
  assert.equal(activeGroup(fa, '/festivals/nowruz'), 'culture')
  assert.equal(activeGroup(fa, '/province/fars'), 'culture')
  assert.equal(activeGroup(fa, '/passport'), 'me')
  assert.equal(activeGroup(fa, '/city/shiraz'), 'me')
  assert.equal(activeGroup(fa, '/me'), 'me')
  assert.equal(activeGroup(fa, '/kingdom'), null)
  assert.equal(isActive('/library', '/library/hafez/ghazal/12'), true)
  assert.equal(isActive('/kings', '/kings/'), true)
  assert.equal(isActive('/king/darius-i', '/kings'), false)
  assert.equal(isActive(DYNASTIES_HREF, '/explore'), false)
  assert.equal(activeGroup(navFor('en'), '/en/king/darius-i'), 'history')
  assert.equal(activeGroup(navFor('en'), '/en/kingdom'), null)
})

test('«تازه» is fed from «تازه‌ها»: the committed list is current, and a menu page has the mark exactly when it is on it', async () => {
  const { freshPaths } = await import('../../lib/menuFresh')
  const { WHATS_NEW_ENTRIES } = await import('../../data/whatsNew')
  const { FRESH_PATHS } = await import('../../data/menuFresh')
  assert.deepEqual([...FRESH_PATHS], freshPaths(WHATS_NEW_ENTRIES), 'data/menuFresh.ts is out of date: run `npx tsx scripts/menu-fresh.ts`')
  const fresh = new Set(FRESH_PATHS)
  for (const g of groups('fa')) for (const s of g.sections) for (const i of s.items) assert.equal(!!i.isNew, fresh.has(i.href), i.href)
})
test('freshness is measured from the newest entry: five days, no clock', async () => {
  const { freshPaths } = await import('../../lib/menuFresh')
  const e = [{ path: '/a', isoDate: '2026-12-31' }, { path: '/b', isoDate: '2026-12-26' }, { path: '/c', isoDate: '2026-12-25' }]
  assert.deepEqual(freshPaths(e), ['/a', '/b']); assert.deepEqual(freshPaths([]), [])
})
test('a section shows seven choices at once; fresh pages sit first (three at most), the rest wait behind «بیشتر», nothing is lost', async () => {
  const { splitSection, MAIN_VISIBLE } = await import('./menu')
  assert.equal(MAIN_VISIBLE, 7)
  for (const g of groups('fa')) for (const s of g.sections) {
    const { main, more } = splitSection(s)
    assert.ok(main.length <= 7); assert.equal(main.length + more.length, s.items.length)
    const lead = s.items.slice(0, 3).filter((i) => i.isNew).length, firstOld = s.items.findIndex((i) => !i.isNew)
    assert.ok(firstOld === -1 || firstOld >= lead, `${s.title}: fresh pages come first`)
  }
})
test('search finds every page of the explore catalog by its Persian name or an address that leads to it', async () => {
  const { SITE_PAGES } = await import('../../lib/sitePages')
  const searchable = new Set(SITE_PAGES.filter((p) => p.searchable).map((p) => p.fa.path))
  // kings, eras and places are found by the entity search; every other page needs its own entry
  const missing = exploreHrefs().filter((h) => !h.includes('#') && !/^\/(king|era|place)\//.test(h) && !searchable.has(h))
  assert.deepEqual(missing, [], 'pages of the catalog that the site search cannot find')
})
