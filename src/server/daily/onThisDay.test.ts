import assert from 'node:assert/strict'
import { test } from 'node:test'
import { allDayEntries, onThisDay } from './onThisDay'

test('the on-this-day index only holds sourced, exact days taken from the dossiers', () => {
  const all = allDayEntries()
  assert.ok(all.length >= 60, `only ${all.length} dated entries`)
  for (const e of all) {
    assert.ok(e.sources.length > 0, `${e.id} has no source`)
    assert.ok(e.m >= 1 && e.m <= 12 && e.d >= 1 && e.d <= 31, e.id)
    assert.ok(e.href.startsWith('/'), e.id)
    assert.ok(e.title.trim(), e.id)
  }
  const ids = new Set(all.map((e) => e.id))
  assert.equal(ids.size, all.length, 'duplicate ids')
})

test('known days are found and empty days fall back gracefully', () => {
  const coup = onThisDay(8, 19)
  assert.equal(coup.match, 'exact')
  assert.ok(coup.entries.some((e) => e.href === '/event/28-mordad'))
  const dey = onThisDay(1, 8)
  assert.ok(dey.entries.some((e) => e.href === '/event/dey-1404'))
  for (let m = 1; m <= 12; m++) for (let d = 1; d <= 28; d++) {
    const r = onThisDay(m, d)
    assert.notEqual(r.match, 'none', `${m}/${d} has nothing`)
  }
})

test('nothing on the list names Jannatkhah', () => {
  assert.doesNotMatch(JSON.stringify(allDayEntries()), /جنت‌?خواه|Jannat/i)
})
