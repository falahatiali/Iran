import assert from 'node:assert/strict'
import { test } from 'node:test'
import { beyhaqiGrade, beyhaqiNext, cleanPage, cleanProposal, tidy } from './rules'

const ok = { page: '/dynasty/elam', kind: 'correction', quote: 'متن', proposal: 'سال درست این رویداد ۵۳۹ پیش از میلاد است، نه سال دیگر.', source: '' }

test('a page is a path on this site, never a link, a query, or a private area', () => {
  assert.equal(cleanPage('/dynasty/elam'), '/dynasty/elam')
  assert.equal(cleanPage('/king/کوروش/'), '/king/کوروش')
  for (const bad of ['dynasty/elam', 'https://example.com/x', '//evil.test', '/a?b=1', '/a#b', '/a/../b', '/admin/users', '/account/login', '/', '', 5, null]) {
    assert.equal(cleanPage(bad), null, String(bad))
  }
})

test('text is tidied: control and direction marks go, lines are trimmed, blank lines collapse', () => {
  assert.equal(tidy('  a‮ b \r\n\r\n\r\n\r\n c\u0007 '), 'a b\n\nc')
  assert.equal(tidy(5), '')
})

test('a proposal needs a page, a kind, and enough words', () => {
  assert.equal(cleanProposal(ok).ok, true)
  assert.deepEqual(cleanProposal({ ...ok, kind: 'x' }), { ok: false, error: 'invalid_input' })
  assert.deepEqual(cleanProposal({ ...ok, page: 'x' }), { ok: false, error: 'invalid_input' })
  assert.deepEqual(cleanProposal({ ...ok, proposal: 'کوتاه' }), { ok: false, error: 'too_short' })
  assert.deepEqual(cleanProposal({ ...ok, proposal: 'ا'.repeat(2001) }), { ok: false, error: 'too_long' })
  assert.deepEqual(cleanProposal({ ...ok, quote: 'ا'.repeat(401) }), { ok: false, error: 'too_long' })
})

test('the grade of «نشان بیهقی» follows the accepted count: 1, 5, 20', () => {
  assert.deepEqual([0, 1, 4, 5, 19, 20, 99].map(beyhaqiGrade), [0, 1, 1, 2, 2, 3, 3])
  assert.deepEqual([0, 1, 5, 20].map(beyhaqiNext), [1, 5, 20, null])
})
