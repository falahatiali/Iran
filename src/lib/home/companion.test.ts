import assert from 'node:assert/strict'
import test from 'node:test'
import { choosePath, EMPTY_CARAVAN, finishFirstStop, hasJourney } from './caravan'
import { PATH_IDS, PATHS } from './caravanPaths'
import { companionOf, readHere, travelling } from './companion'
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
  assert.equal(before.reached, false, 'a seal needs half the page')
  assert.equal(before.done, 1)
  assert.equal(before.next?.href, '/battle/carrhae', 'the next stop is after this one, not this one')
  const after = companionOf(c, read('/king/darius-i'), '/king/darius-i')
  assert.equal(after.kind === 'stop' && after.reached, true)
  assert.equal(after.kind === 'stop' && after.done, 2)
})

test('a stop read out of order points on, then back to what was skipped; the last stop of a finished road has no next', () => {
  const c = finishFirstStop(choosePath(EMPTY_CARAVAN, 'roots', '2026-12-20'), true, '2026-12-20').state
  const last = companionOf(c, read('/province/tehran'), '/province/tehran')
  assert.equal(last.kind === 'stop' && last.next?.href, '/province/fars', 'nothing after the last stop: the first one skipped')
  const all = { ...read('/province/fars', '/place/bisotun', '/province/isfahan', '/province/tehran'), }
  const full = { ...c, opened: ['/civilizations', '/provinces'] }
  const end = companionOf(full, all, '/province/tehran')
  assert.equal(end.kind === 'stop' && end.next, null)
  assert.equal(end.kind === 'stop' && end.done, 7)
})

test('another reading page points back to the road; a page that is not for reading says nothing', () => {
  const c = finishFirstStop(choosePath(EMPTY_CARAVAN, 'kings', '2026-12-20'), true, '2026-12-20').state
  const a = companionOf(c, {}, '/king/xerxes-i')
  assert.equal(a.kind, 'aside')
  if (a.kind === 'aside') { assert.equal(a.next.href, '/king/darius-i'); assert.equal(a.next.index, 1) }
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
