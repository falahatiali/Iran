import assert from 'node:assert/strict'
import test from 'node:test'
import { applyGuess, EMPTY_STATE, type DayResult, type Feedback } from '../chistan/game'
import { cloudKey, dateOfCloudKey, daysToUpload, decodeDay, encodeDay, mergeCloud } from './cloudProgress'

const f = (id: string, correct = false): Feedback => ({ id, name: id, correct, sameDynasty: false, direction: 'later' })
const play = (...g: Feedback[]) => g.reduce<DayResult | undefined>((r, x) => applyGuess(r, x), undefined)!

test('keys stay inside CloudStorage\'s alphabet and round-trip', () => {
  assert.equal(cloudKey('2026-12-07'), 'chistan_20261207')
  assert.match(cloudKey('2026-12-07'), /^[A-Za-z0-9_-]{1,128}$/)
  assert.equal(dateOfCloudKey('chistan_20261207'), '2026-12-07')
  assert.equal(dateOfCloudKey('other_20261207'), null)
})

test('a day from another device fills a gap; a finished game beats an open one; more guesses beat fewer', () => {
  const open = play(f('a'))
  const won = play(f('a'), f('b', true))
  const local = { ...EMPTY_STATE, days: { '2026-12-06': open, '2026-12-07': won } }
  const cloud = { [cloudKey('2026-12-05')]: encodeDay(won)!, [cloudKey('2026-12-06')]: encodeDay(won)!, [cloudKey('2026-12-07')]: encodeDay(open)! }
  const merged = mergeCloud(local, cloud)
  assert.deepEqual(merged.days['2026-12-05'], won)
  assert.deepEqual(merged.days['2026-12-06'], won)
  assert.equal(merged.days['2026-12-07'], won, 'the local finished game stays')
})

test('nothing new means the same object (no needless re-render or write)', () => {
  const local = { ...EMPTY_STATE, days: { '2026-12-07': play(f('a'), f('b', true)) } }
  assert.equal(mergeCloud(local, { [cloudKey('2026-12-07')]: encodeDay(play(f('a')))! }), local)
  assert.equal(mergeCloud(local, {}), local)
})

test('junk from the cloud is ignored', () => {
  for (const raw of ['', 'not json', '{"guesses":"x","done":true,"won":true}', JSON.stringify({ guesses: Array(7).fill({ id: 'a', correct: false }), done: true, won: false })]) {
    assert.equal(decodeDay(raw), null, raw)
  }
  const local = { ...EMPTY_STATE, days: {} }
  assert.equal(mergeCloud(local, { chistan_20261207: 'junk', evil_key: '{}' }), local)
})

test('only days that differ from the cloud are uploaded', () => {
  const won = play(f('a', true))
  const local = { ...EMPTY_STATE, days: { '2026-12-06': won, '2026-12-07': play(f('a')) } }
  const up = daysToUpload(local, { [cloudKey('2026-12-06')]: encodeDay(won)! })
  assert.deepEqual(up.map(([k]) => k), ['chistan_20261207'])
})
