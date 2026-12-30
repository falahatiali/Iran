import assert from 'node:assert/strict'
import { test } from 'node:test'
import { archive, check, daysSince, lineOfDay, plain, wordsOf } from './model'

const V = 'سَمَن‌بویان، غُبارِ غَم چو بِنْشینَنْد؛ بِنْشانَنْد'

test('plain forms ignore marks, ZWNJ, Arabic letter variants and punctuation', () => {
  assert.equal(plain('بِنْشینَنْد'), 'بنشینند')
  assert.equal(plain('می‌خوانند'), 'میخوانند')
  assert.equal(plain('كي'), 'کی')
  assert.equal(plain('خانۀ'), 'خانه')
  assert.equal(plain('«حافظ،»'), 'حافظ')
})
test('words split at spaces and punctuation, not at ZWNJ', () => {
  assert.deepEqual(wordsOf('می‌خوانند، می‌رانند'), ['می‌خوانند', 'می‌رانند'])
})
test('exact: the same letters however spaced, marked or typed', () => {
  assert.equal(check('سمن بویان غبار غم چو بنشینند بنشانند', V).verdict, 'exact')
  assert.equal(check('سمن‌بویان غبار غم چو بنشینند، بنشانند', V).verdict, 'exact')
  assert.equal(check('سمنبويان غبار غم چو بنشينند بنشانند', V).verdict, 'exact')
})
test('close: a letter or one word off, and the missed word is named', () => {
  const c = check('سمن بویان غبار غم چو بنشینند بنشاند', V)
  assert.equal(c.verdict, 'close')
  assert.deepEqual(c.missed, ['بِنْشانَنْد'])
  assert.equal(check('سمن بویان غبار غم چو بنشینند', V).verdict, 'close')
})
test('different and empty', () => {
  assert.equal(check('ساقی حدیث سرو و گل', V).verdict, 'different')
  assert.equal(check('   ', V).verdict, 'empty')
  assert.ok(check('ساقی حدیث سرو و گل', V).missed.length >= 3)
})
test('the day picks a line by the date alone and cycles', () => {
  assert.equal(daysSince('2026-12-31'), 0)
  assert.equal(daysSince('2027-01-02'), 2)
  assert.equal(daysSince('nope'), null)
  assert.equal(lineOfDay(0, 15), 0)
  assert.equal(lineOfDay(16, 15), 1)
  assert.equal(lineOfDay(-3, 15), 0)
})
test('the archive lists days gone by newest first, each line once', () => {
  assert.deepEqual(archive(0, 5), [0])
  assert.deepEqual(archive(2, 5), [2, 1, 0])
  assert.equal(archive(40, 5).length, 5)
  assert.equal(new Set(archive(40, 5)).size, 5)
})
