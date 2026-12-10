import assert from 'node:assert/strict'
import { test } from 'node:test'
import { cleanFollowKeys, FOLLOW_MAX, followKey, followParam, isFollowKey, kindOf, slugOf } from './keys'

test('a key is <kind>:<slug> with a known kind and a lowercase slug', () => {
  for (const k of ['king:reza-shah', 'dynasty:qajars', 'event:28-mordad', 'place:bisotun', 'province:razavi-khorasan']) assert.ok(isFollowKey(k), k)
  for (const k of ['', 'king:', 'king:Reza', 'queen:x', 'king:-x', 'king:a b', 'king:a/b', 'king:<script>', 42, null, `king:${'a'.repeat(65)}`]) assert.equal(isFollowKey(k), false, String(k))
  assert.equal(followKey('event', 'mashruteh'), 'event:mashruteh')
  assert.equal(kindOf('event:28-mordad'), 'event')
  assert.equal(slugOf('event:28-mordad'), '28-mordad')
})

test('untrusted lists are cleaned: malformed dropped, duplicates once, order kept, never an error', () => {
  assert.deepEqual(cleanFollowKeys(['king:a', 'bad', 'king:a', 'event:b', 7]), ['king:a', 'event:b'])
  assert.deepEqual(cleanFollowKeys('king:a~event:b,place:c bogus'), ['king:a', 'event:b', 'place:c'])
  assert.deepEqual(cleanFollowKeys(undefined), [])
  assert.deepEqual(cleanFollowKeys({ f: 'king:a' }), [])
  const many = Array.from({ length: FOLLOW_MAX + 20 }, (_, i) => `king:k${i}`)
  assert.equal(cleanFollowKeys(many).length, FOLLOW_MAX)
})

test('a link carries the list joined by ~, and reads back the same', () => {
  const keys = cleanFollowKeys(['king:reza-shah', 'event:28-mordad'])
  assert.equal(followParam(keys), 'king:reza-shah~event:28-mordad')
  assert.deepEqual(cleanFollowKeys(followParam(keys)), keys)
  assert.deepEqual(cleanFollowKeys(decodeURIComponent(encodeURIComponent(followParam(keys)))), keys)
})
