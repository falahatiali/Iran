import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import test from 'node:test'
import vm from 'node:vm'
import { exploreHrefs } from '../../components/explore/catalog'
import { hero as deyHero } from '../../data/dey1404'
import { featuredKings } from '../../data/featured'
import { DISCOVERY_BOOT_SCRIPT, DOOR_ATTR, DOORS, MOMENTS_ATTR, PINNED_MOMENTS, ROTATING_MOMENTS, ROTATING_SHOWN, dayIndex, discoveryCss, doorPick, markDay, momentPicks } from './discovery'

const ALL = [...PINNED_MOMENTS, ...ROTATING_MOMENTS]

test('every turning point opens a real page, and a battle link lands on that battle', () => {
  assert.equal(new Set(ALL.map((m) => m.id)).size, ALL.length)
  assert.equal(new Set(ALL.map((m) => m.href)).size, ALL.length)
  const catalog = exploreHrefs()
  for (const m of ALL) {
    const [path, anchor] = m.href.split('#')
    if (path.startsWith('/king/')) {
      const king = featuredKings[path.slice('/king/'.length)]
      assert.ok(king, `${m.id}: ${path} has a dossier`)
      if (anchor?.startsWith('battle-')) assert.ok(king.campaign?.battles?.some((b) => `battle-${b.id}` === anchor), `${m.id}: #${anchor}`)
      else if (anchor) assert.equal(`${path}#${anchor}`, '/king/jalal-al-din#mongol-invasion')
    } else {
      assert.ok(catalog.includes(path), `${m.id}: ${path} is a page of the site`)
      assert.equal(anchor, undefined)
    }
    assert.ok(m.when && m.title && m.line.length <= 110, m.id)
  }
})

test('the memorial card gives the count its own page gives', () => {
  const names = /فهرست ([۰-۹]+) جان‌باخته/.exec(deyHero.description)?.[1]
  assert.ok(names)
  assert.ok(PINNED_MOMENTS[0].line.replace('٬', '').includes(names), names)
})

test('a card has a credited photo or a mark, never neither', () => {
  const credits = readFileSync('public/media/ATTRIBUTION.txt', 'utf8')
  for (const m of ALL) {
    if (m.img) {
      for (const ext of ['avif', 'webp']) assert.ok(existsSync(`public/media/home/moments/${m.img}.${ext}`), `${m.img}.${ext}`)
      assert.ok(m.alt && m.credit, m.id)
      assert.ok(credits.includes(`home/moments/${m.img}.`), `${m.img} is in ATTRIBUTION.txt`)
    } else assert.ok(m.mark || m.tone === 'memorial', m.id)
  }
})

test('three turning points a day, different tomorrow, and every one comes round', () => {
  const seen = new Set<number>()
  for (let d = 20000; d < 20000 + ROTATING_MOMENTS.length; d++) {
    const today = momentPicks(d), tomorrow = momentPicks(d + 1)
    assert.equal(new Set(today).size, ROTATING_SHOWN)
    assert.ok(today.every((i) => i >= 0 && i < ROTATING_MOMENTS.length))
    assert.ok(today.every((i) => !tomorrow.includes(i)), `day ${d} and the next share no card`)
    today.forEach((i) => seen.add(i))
  }
  assert.equal(seen.size, ROTATING_MOMENTS.length)
  assert.deepEqual(momentPicks(5, 2), [0, 1])
  assert.ok(momentPicks(-4).every((i) => i >= 0))
})

test('the doors are pages of the site, one a day', () => {
  const catalog = exploreHrefs()
  assert.equal(new Set(DOORS.map((d) => d.href)).size, DOORS.length)
  for (const d of DOORS) assert.ok(catalog.includes(d.href), d.href)
  assert.notEqual(doorPick(100), doorPick(101))
  assert.equal(doorPick(100), doorPick(100 + DOORS.length))
})

test('the boot script marks <html> exactly as markDay does', () => {
  for (const [iso, offset] of [['2026-12-12T08:00:00Z', -60], ['2026-12-12T23:30:00Z', -60], ['2027-03-21T02:00:00Z', 300], ['2030-01-01T00:00:00Z', 0]] as const) {
    const at = new Date(iso)
    class FakeDate { getTime() { return at.getTime() } getTimezoneOffset() { return offset } }
    const now = new FakeDate() as unknown as Date
    const viaScript = new Map<string, string>(), viaCode = new Map<string, string>()
    vm.runInNewContext(DISCOVERY_BOOT_SCRIPT, { Date: FakeDate, document: { documentElement: { setAttribute: (k: string, v: string) => viaScript.set(k, v) } } })
    markDay({ setAttribute: (k: string, v: string) => viaCode.set(k, v), hasAttribute: () => false } as unknown as HTMLElement, now)
    assert.deepEqual([...viaScript], [...viaCode], iso)
    assert.equal(viaCode.get(MOMENTS_ATTR), momentPicks(dayIndex(now)).join(' '))
    assert.equal(viaCode.get(DOOR_ATTR), String(doorPick(dayIndex(now))))
  }
  // the reader's own midnight, not UTC's: 23:30 UTC is already tomorrow one hour east
  const late = new Date('2026-12-12T23:30:00Z')
  assert.equal(dayIndex({ getTime: () => late.getTime(), getTimezoneOffset: () => -60 } as Date), dayIndex({ getTime: () => late.getTime(), getTimezoneOffset: () => 0 } as Date) + 1)
})

test('the CSS has a rule for every rotating card and every door', () => {
  const css = discoveryCss()
  ROTATING_MOMENTS.forEach((_, i) => assert.ok(css.includes(`[data-rot="${i}"]`)))
  DOORS.forEach((_, i) => assert.ok(css.includes(`[data-door="${i}"]`)))
})
