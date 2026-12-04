import assert from 'node:assert/strict'
import { test } from 'node:test'
import { activeGroup, isActive, MAX_TOP_LEVEL, navFor } from './menu'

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

test('the Persian menu still reaches every page the flat header had', () => {
  const hrefs = navFor('fa').flatMap((e) => (e.kind === 'group' ? e.items.map((i) => i.href) : [e.href]))
  for (const h of ['/', '/library', '/chistan', '/cylinder', '/archives', '/king/darius-i', '/timeline', '/kings', '/about']) assert.ok(hrefs.includes(h), h)
})

test('active links: home only on itself, sections also on their sub-pages', () => {
  assert.equal(isActive('/', '/'), true)
  assert.equal(isActive('/', '/kings'), false)
  assert.equal(isActive('/library', '/library/hafez/ghazal/12'), true)
  assert.equal(isActive('/kings', '/kings/'), true)
  assert.equal(isActive('/king/darius-i', '/kings'), false)
  assert.equal(activeGroup(navFor('fa'), '/province/fars'), 'explore')
  assert.equal(activeGroup(navFor('fa'), '/king/cyrus-ii'), 'history')
  assert.equal(activeGroup(navFor('fa'), '/'), null)
  assert.equal(activeGroup(navFor('en'), '/en/king/darius-i'), 'history')
  assert.equal(activeGroup(navFor('en'), '/en/kingdom'), null)
  assert.equal(activeGroup(navFor('fa'), '/provinces'), 'explore')
  assert.equal(activeGroup(navFor('fa'), '/event/dey-1404'), 'events')
  assert.equal(activeGroup(navFor('fa'), '/shahnameh/sohrab'), 'library')
})
