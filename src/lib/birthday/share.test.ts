import assert from 'node:assert/strict'
import { test } from 'node:test'
import { birthdayPath, shareText, withUtm } from './share'
import { cardFileName, cardImagePath, cardPagePath } from './cardLinks'

test('the share text is the card\'s own big line and first line; never a year', () => {
  const t = shareText({ big: 'من مهرروزم', lines: ['زادهٔ جشن مهرگان', '۱۶ مهر، ۸ اکتبر'] })
  assert.equal(t, 'من مهرروزم؛ زادهٔ جشن مهرگان. شناسنامهٔ تاریخی روز تو چیست؟')
  assert.doesNotMatch(t, /\d{4}|[۰-۹]{4}/)
  assert.equal(birthdayPath('07-16'), '/birthday/07-16')
  assert.equal(withUtm('https://iiraan.com/birthday/07-16', 'copy'), 'https://iiraan.com/birthday/07-16?utm_source=birthday_share&utm_medium=copy')
})

test('card links: the image by size, the page, a name only when there is one, encoded', () => {
  assert.equal(cardImagePath('08-10', 'story', null), '/card/birthday/08-10/story')
  assert.equal(cardImagePath('08-10', 'x', 'سارا'), `/card/birthday/08-10/x?n=${encodeURIComponent('سارا')}`)
  assert.equal(cardPagePath('08-10', null), '/birthday/card/08-10')
  assert.equal(cardPagePath('08-10', 'Ali Reza'), '/birthday/card/08-10?n=Ali%20Reza')
  assert.equal(cardFileName('08-10', 'post'), 'iiraan-birthday-08-10-post.png')
})
