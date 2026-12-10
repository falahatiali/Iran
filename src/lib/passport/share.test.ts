import assert from 'node:assert/strict'
import { test } from 'node:test'
import { parseShareCount, passportSharePath, passportShareText } from './share'

test('the share link carries only a count', () => {
  assert.equal(passportSharePath(12), '/passport/s/12')
  assert.equal(passportSharePath(-3), '/passport/s/0')
  assert.match(passportShareText(12, 47), /۱۲ مُهر از ۴۷ دودمان/)
  assert.doesNotMatch(passportShareText(0, 47), /۰ مُهر/)
})

test('a share count must be one the site could have made', () => {
  assert.equal(parseShareCount('12', 47), 12)
  assert.equal(parseShareCount('0', 47), 0)
  for (const bad of ['48', '-1', '1.5', 'abc', '', '012', '0012', undefined]) assert.equal(parseShareCount(bad, 47), null, String(bad))
})
