import assert from 'node:assert/strict'
import { test } from 'node:test'
import { glyphsText, toOldPersian } from './cuneiform'

test('Cyrus comes out as the royal inscriptions spell it (Kūruš)', () => {
  assert.equal(glyphsText(toOldPersian('کوروش')), '𐎤𐎢𐎽𐎢𐏁')
  assert.equal(glyphsText(toOldPersian('Kuuruush')), '𐎤𐎢𐎽𐎢𐏁')
})

test('Darius in Old Persian letters gives the known spelling', () => {
  // d-ā-r-a-y-a-v-a-u-š: da a ra ya va u ša
  assert.equal(glyphsText(toOldPersian('Daarayavaush')), '𐎭𐎠𐎼𐎹𐎺𐎢𐏁')
})

test('words are divided, the input is bounded and unknown characters are skipped', () => {
  const g = toOldPersian('علی رضا')
  assert.ok(g.some((x) => x.rom === '·'))
  assert.equal(toOldPersian('').length, 0)
  assert.equal(toOldPersian('123 !!!').length, 0)
  assert.ok(toOldPersian('a'.repeat(100)).length <= 40)
})
