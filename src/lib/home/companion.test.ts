import assert from 'node:assert/strict'
import test from 'node:test'
import { choosePath, EMPTY_CARAVAN, finishFirstStop, hasJourney, seal, SEAL_SINCE, stopSeen } from './caravan'
import { PATH_IDS, PATHS } from './caravanPaths'
import { adoptSeals, companionOf, readHere, sealTime, travelling } from './companion'
import { LIST_STOPS } from './pathIds'
import { readableKind } from '../progress/reading'

const read = (...paths: string[]) => Object.fromEntries(paths.map((p) => [p, { at: 1, pct: 0.8 }]))

test('a reader without a path is invited only on a page that is a stop of some path', () => {
  const a = companionOf(EMPTY_CARAVAN, {}, '/king/darius-i')
  assert.equal(a.kind, 'invite')
  if (a.kind === 'invite') { assert.equal(a.path.id, 'kings'); assert.equal(a.index, 1) }
  assert.equal(companionOf(EMPTY_CARAVAN, {}, '/king/darius-i/').kind, 'invite', 'a trailing slash is the same page')
  assert.equal(companionOf(EMPTY_CARAVAN, {}, '/king/xerxes-i').kind, 'none')
  assert.equal(companionOf(EMPTY_CARAVAN, {}, '/').kind, 'none')
})

test('on a stop of the own path: where it is, whether its seal is earned, and the stop after it', () => {
  const c = finishFirstStop(choosePath(EMPTY_CARAVAN, 'kings', '2026-12-20'), true, '2026-12-20').state
  const before = companionOf(c, { '/king/darius-i': { at: 1, pct: 0.2 } }, '/king/darius-i')
  assert.equal(before.kind, 'stop')
  if (before.kind !== 'stop') return
  assert.equal(before.index, 1)
  assert.equal(before.reached, false)
  assert.equal(before.done, 0, 'the first page too is sealed by reading it, not by the answer on the home page')
  assert.equal(before.next?.href, '/battle/carrhae', 'the next stop is after this one, not this one')
  // scrolling to the end since seals are kept is not reading: the seal comes only when it is earned
  const now = SEAL_SINCE + 1000
  const scrolled = companionOf(c, { '/king/darius-i': { at: now, pct: 1 } }, '/king/darius-i')
  assert.equal(scrolled.kind === 'stop' && scrolled.reached, false)
  const after = companionOf(seal(c, '/king/darius-i'), { '/king/darius-i': { at: now, pct: 1 } }, '/king/darius-i')
  assert.equal(after.kind === 'stop' && after.reached, true)
  assert.equal(after.kind === 'stop' && after.done, 1)
  // a page read half-way down before seals were kept still counts
  const old = companionOf(c, read('/king/darius-i'), '/king/darius-i')
  assert.equal(old.kind === 'stop' && old.reached, true)
})

test('a stop read out of order points on, then back to what was skipped; the last stop of a finished road has no next', () => {
  const c = finishFirstStop(choosePath(EMPTY_CARAVAN, 'roots', '2026-12-20'), true, '2026-12-20').state
  const last = companionOf(c, read('/province/tehran'), '/province/tehran')
  assert.equal(last.kind === 'stop' && last.next?.href, '/archives', 'nothing after the last stop: the first one skipped')
  const all = { ...read('/province/fars', '/place/bisotun', '/province/isfahan', '/province/tehran'), }
  const full = { ...seal(c, '/archives'), opened: ['/civilizations', '/provinces'] }
  const end = companionOf(full, all, '/province/tehran')
  assert.equal(end.kind === 'stop' && end.next, null)
  assert.equal(end.kind === 'stop' && end.done, 7)
})

test('another reading page points back to the road; a page that is not for reading says nothing', () => {
  const c = finishFirstStop(choosePath(EMPTY_CARAVAN, 'kings', '2026-12-20'), true, '2026-12-20').state
  const a = companionOf(c, {}, '/king/xerxes-i')
  assert.equal(a.kind, 'aside')
  if (a.kind === 'aside') { assert.equal(a.next.href, '/king/cyrus-ii', 'the story on the home page was the invitation; its page comes first'); assert.equal(a.next.index, 0) }
  assert.equal(companionOf(c, {}, '/games').kind, 'none')
  assert.equal(companionOf(c, {}, '/').kind, 'none')
})

test('reading lights the fire for a traveller on any page, and never makes a traveller of a passer-by', () => {
  assert.equal(readHere(EMPTY_CARAVAN, '/king/cyrus-ii', '2026-12-21'), EMPTY_CARAVAN)
  assert.equal(travelling(EMPTY_CARAVAN), false)
  let c = finishFirstStop(choosePath(EMPTY_CARAVAN, 'roots', '2026-12-20'), true, '2026-12-20').state
  c = readHere(c, '/king/xerxes-i', '2026-12-21')
  assert.deepEqual(c.fire.days, ['2026-12-20', '2026-12-21'])
  assert.equal(c.lastVisit, '2026-12-20')
  assert.equal(readHere(c, '/king/xerxes-i', '2026-12-21').fire.days.length, 2, 'once a day')
  // a list page of the path is not in the reading log: being on it opens it
  assert.deepEqual(readHere(c, '/provinces', '2026-12-21').opened, ['/provinces'])
  assert.deepEqual(readHere(c, '/province/fars', '2026-12-21').opened, [], 'a page the log follows earns its seal by reading')
  // a path chosen from a page (no first stop on the home page) sets out with the first page read
  const joined = readHere(choosePath(EMPTY_CARAVAN, 'kings', '2026-12-21'), '/king/darius-i', '2026-12-21')
  assert.equal(hasJourney(joined), true)
})

test('the list of stops the reading log does not follow matches the paths', () => {
  const lists = PATH_IDS.flatMap((id) => PATHS[id].stops.map((s) => s.href)).filter((h) => !readableKind(h))
  assert.deepEqual([...new Set(lists)].sort(), [...LIST_STOPS].sort())
})

test('a stop begun and left comes before a new one, the latest first, with how far it was read', () => {
  const c = finishFirstStop(choosePath(EMPTY_CARAVAN, 'kings', '2026-12-20'), true, '2026-12-20').state
  const now = SEAL_SINCE + 1000
  const log = { '/king/shapur-i': { at: now, pct: 0.25 }, '/king/abbas-i': { at: now + 5, pct: 0.6 }, '/king/nader': { at: now + 9, pct: 0.02 } }
  const a = companionOf(c, log, '/king/xerxes-i')
  assert.equal(a.kind === 'aside' && a.next.href, '/king/abbas-i')
  assert.equal(a.kind === 'aside' && a.next.resume, 0.6)
  assert.match(a.kind === 'aside' ? a.next.why : '', /شاه عباس/)
  // on the half-read page itself, the other one left behind is next; with none left, the road goes on in order
  const b = companionOf(c, log, '/king/abbas-i')
  assert.equal(b.kind === 'stop' && b.next?.href, '/king/shapur-i')
  const d = companionOf(c, {}, '/king/xerxes-i')
  assert.equal(d.kind === 'aside' && d.next.href, '/king/cyrus-ii')
  assert.equal(d.kind === 'aside' && d.next.resume, undefined)
})

test('seals of the older rule are written down once, and a later visit does not take them away', () => {
  const c = finishFirstStop(choosePath(EMPTY_CARAVAN, 'kings', '2026-12-20'), true, '2026-12-20').state
  const adopted = adoptSeals(c, { '/king/darius-i': { at: 5, pct: 0.7 }, '/king/nader': { at: 5, pct: 0.3 }, '/shahnameh/zal': { at: 5, pct: 0.9 }, '/king/xerxes-i': { at: 5, pct: 1 } })
  assert.deepEqual(adopted.sealed, ['/king/darius-i', '/shahnameh/zal'], 'stops of every path, read half-way; nothing else')
  assert.equal(adoptSeals(adopted, {}), adopted)
  assert.equal(stopSeen(adopted, { '/king/darius-i': { at: SEAL_SINCE + 1, pct: 0.1 } }, '/king/darius-i', 1), true)
  assert.equal(adoptSeals(c, { '/king/darius-i': { at: SEAL_SINCE + 1, pct: 1 } }), c, 'a page only scrolled since then earns nothing')
})

test('the time a seal asks for follows the length of the page, within bounds', () => {
  assert.equal(sealTime(0), 20_000)
  assert.equal(sealTime(880), 60_000)
  assert.equal(sealTime(20_000), 120_000)
})

test('earned seals survive storage and are joined when two copies of the journey meet', async () => {
  const { mergeCaravan, parseCaravan } = await import('./caravan')
  const a = seal(choosePath(EMPTY_CARAVAN, 'kings', '2026-12-20'), '/king/darius-i')
  const b = seal(choosePath(EMPTY_CARAVAN, 'kings', '2026-12-20'), '/king/nader')
  assert.deepEqual(parseCaravan(JSON.parse(JSON.stringify(a))).sealed, ['/king/darius-i'])
  assert.deepEqual(parseCaravan({ ...a, sealed: ['x', 5, '/ok'] }).sealed, ['/ok'])
  assert.deepEqual([...mergeCaravan(a, b).sealed].sort(), ['/king/darius-i', '/king/nader'])
  assert.deepEqual(parseCaravan({ v: 1 }).sealed, [], 'a journey kept before seals were written has none yet')
})
