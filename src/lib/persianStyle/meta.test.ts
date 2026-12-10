import assert from 'node:assert/strict'
import { test } from 'node:test'
import { metaDescriptionProblem } from './meta'

test('a meta description is 120–155 characters and never ends with an ellipsis', () => {
  const ok = 'استوانهٔ کوروش، نوشته‌ای به خط میخی اکدی از ۵۳۹ پ.م.، شرح گشودن بابل به دست کوروش بزرگ است و امروز در موزهٔ بریتانیا نگه‌داری می‌شود.'
  assert.ok(ok.length >= 120 && ok.length <= 155, String(ok.length))
  assert.equal(metaDescriptionProblem(ok), null)
  assert.match(metaDescriptionProblem('کوتاه.')!, /too short/)
  assert.match(metaDescriptionProblem(ok + ok)!, /too long/)
  assert.match(metaDescriptionProblem(ok.slice(0, 130) + '…')!, /ellipsis/)
})
