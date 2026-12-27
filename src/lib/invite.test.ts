import { test } from 'node:test'
import assert from 'node:assert/strict'
import { INVITE, isHost, mayClaim, memberNoOf, parseInvite } from './invite'

const DAY = 86_400_000
test('a member number is a plain positive whole number', () => {
  assert.equal(memberNoOf('42'), 42)
  for (const bad of ['0', '-1', '4.2', '042', 'abc', '', '1e3', '9999999999', null, 4.5]) assert.equal(memberNoOf(bad), null)
})
test('a remembered invitation lasts a while and no longer; junk is ignored', () => {
  const now = Date.UTC(2027, 0, 10)
  assert.deepEqual(parseInvite(JSON.stringify({ no: 7, at: now - DAY }), now), { no: 7, at: now - DAY })
  assert.equal(parseInvite(JSON.stringify({ no: 7, at: now - INVITE.keepDays * DAY }), now), null)
  assert.equal(parseInvite(JSON.stringify({ no: 7, at: now + 1000 }), now), null)
  for (const bad of [null, '', '{', '[]', '{"no":"x","at":1}']) assert.equal(parseInvite(bad, now), null)
})
test('only a young account can be counted; three friends make a host', () => {
  const now = Date.UTC(2027, 0, 10)
  assert.equal(mayClaim(now - DAY, now), true)
  assert.equal(mayClaim(now - INVITE.claimDays * DAY, now), false)
  assert.equal(isHost(2), false); assert.equal(isHost(3), true); assert.equal(isHost(null), false)
})
