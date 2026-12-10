import assert from 'node:assert/strict'
import { test } from 'node:test'
import { activeGroup, isActive, isCurrent, MAX_TOP_LEVEL, navFor } from './menu'
import { exploreHrefs } from '../explore/catalog'

for (const locale of ['fa', 'en'] as const) {
  test(`the ${locale} header stays short: few top-level entries, the rest in groups`, () => {
    const nav = navFor(locale)
    assert.ok(nav.length <= MAX_TOP_LEVEL, `${nav.length} top-level entries`)
    for (const e of nav) if (e.kind === 'group') assert.ok(e.items.length >= 2 && e.items.length <= 7, `${e.label}: ${e.items.length} items`)
    const hrefs = nav.flatMap((e) => (e.kind === 'group' ? e.items.map((i) => i.href) : [e.href]))
    assert.equal(new Set(hrefs).size, hrefs.length, 'every page appears once')
    for (const h of hrefs) assert.match(h, /^\/[a-z0-9/-]*$/)
  })
}

test('the Persian header has exactly four destinations plus search, each with an icon', () => {
  const nav = navFor('fa')
  assert.deepEqual(nav.map((e) => (e.kind === 'link' ? [e.href, e.label] : null)), [['/today', 'امروز'], ['/', 'کاروان'], ['/explore', 'کاوش'], ['/passport', 'من']])
  for (const e of nav) assert.ok(e.kind === 'link' && e.icon, `${e.label} has no icon`)
})

test('everything the old Persian menu reached is on /explore', () => {
  const hrefs = exploreHrefs()
  for (const h of ['/library', '/chistan', '/cylinder', '/archives', '/king/darius-i', '/timeline', '/kings', '/about', '/provinces', '/civilizations', '/festivals', '/shahnameh', '/journeys', '/birthday', '/following', '/event/mashruteh', '/event/28-mordad', '/event/jashn-2500', '/event/dey-1404', '/battle/carrhae', '/property', '/start']) assert.ok(hrefs.includes(h), h)
})

test('current destination: home only on itself, «من» on the reader\'s own pages', () => {
  const [today, caravan, explore, me] = navFor('fa') as Extract<ReturnType<typeof navFor>[number], { kind: 'link' }>[]
  assert.equal(isCurrent(caravan, '/'), true)
  assert.equal(isCurrent(caravan, '/kings'), false)
  assert.equal(isCurrent(today, '/today'), true)
  assert.equal(isCurrent(explore, '/explore'), true)
  assert.equal(isCurrent(me, '/passport'), true)
  assert.equal(isCurrent(me, '/birthday/compare'), true)
  assert.equal(isCurrent(me, '/following'), true)
  assert.equal(isCurrent(me, '/today'), false)
  assert.equal(isActive('/library', '/library/hafez/ghazal/12'), true)
  assert.equal(isActive('/kings', '/kings/'), true)
  assert.equal(isActive('/king/darius-i', '/kings'), false)
  assert.equal(activeGroup(navFor('en'), '/en/king/darius-i'), 'history')
  assert.equal(activeGroup(navFor('en'), '/en/kingdom'), null)
  assert.equal(activeGroup(navFor('fa'), '/'), null)
})
