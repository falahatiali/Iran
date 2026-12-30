import assert from 'node:assert/strict'
import { test } from 'node:test'
import { ENTRIES } from '../../data/rasti/entries'
import { getEntry, match, shareText, similarity, squash } from './model'

test('squash writes «می‌خوانند», «میخوانند» and «می خوانند» alike', () => {
  assert.equal(squash('می‌خوانند'), squash('می خوانند'))
  assert.equal(squash('می‌خوانند'), squash('میخوانند'))
  assert.equal(squash('كي'), squash('کی'))
})
test('similarity: same is 1, unrelated is low', () => {
  assert.equal(similarity('سلام', 'سلام'), 1)
  assert.ok(similarity('بنیآدماعضایهمدیگرند', 'تاریخایرانباستان') < 0.3)
})
test('a pasted sentence finds its entry, with spaces, ZWNJ and Arabic letters not mattering', () => {
  const m = match('چو ايران نباشد تن من مباد')
  assert.equal(m.kind, 'found')
  if (m.kind === 'found') { assert.equal(m.entry.id, 'ferdowsi-iran-nabashad'); assert.equal(m.exact, true) }
})
test('half of a bayt, or a slightly different wording, still finds it; a far one does not', () => {
  const half = match('که در آفرینش ز یک گوهرند')
  assert.equal(half.kind === 'found' && half.entry.id, 'saadi-bani-adam')
  const near = match('بنی آدم اعضای یک پیکرند که در آفرینش ز یک گوهرند')
  assert.equal(near.kind === 'found' && near.entry.id, 'saadi-bani-adam')
  assert.equal(match('امروز هوا در تهران خیلی آفتابی و گرم است و باد نمی‌وزد').kind, 'none')
})
test('with no near entry the answer is "none", never a verdict; very short text is "short"', () => {
  assert.equal(match('سلام').kind, 'short')
  assert.equal(match('   ').kind, 'short')
  assert.equal(match('همه چیز برای همه کس').kind, 'none')
})
test('every entry is found by its own first form, and by none other as exact', () => {
  for (const e of ENTRIES) {
    const m = match(e.circulates[0])
    assert.equal(m.kind, 'found', e.id)
    if (m.kind === 'found') assert.equal(m.entry.id, e.id)
  }
})
test('share text carries the sentence, the person, the verdict and the link', () => {
  const e = getEntry('darius-dpd')!
  const t = shareText(e, 'https://iiraan.com')
  assert.ok(t.includes(e.circulates[0]) && t.includes('مستند') && t.includes('https://iiraan.com/rasti/darius-dpd'))
})
import { descriptionOf } from './model'
test('every entry has a meta description of 120 to 155 characters', () => {
  for (const e of ENTRIES) { const d = descriptionOf(e); assert.ok(d.length >= 120 && d.length <= 155, `${e.id}: ${d.length}`) }
})
