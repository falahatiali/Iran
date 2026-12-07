import assert from 'node:assert/strict'
import { test } from 'node:test'
import { birthdayPath, shareText, withUtm } from './share'

const base = { labels: { jalali: '۱۶ مهر', gregorian: '۸ اکتبر' }, festivals: [], history: { match: 'none' as const, entries: [] } }

test('the share text names the day and the first real thing; never a year', () => {
  assert.match(shareText({ ...base, festivals: [{ slug: 'mehregan', name: 'مهرگان', tagline: '', dateLabel: '', accent: '', icon: 'sun-crown' }] }), /۱۶ مهر.*هم‌روز با مهرگان/)
  assert.match(shareText(base), /روزهای نزدیک/)
  assert.doesNotMatch(shareText(base), /\d{4}|[۰-۹]{4}/)
  assert.equal(birthdayPath('07-16'), '/birthday/07-16')
  assert.equal(withUtm('https://iiraan.com/birthday/07-16', 'copy'), 'https://iiraan.com/birthday/07-16?utm_source=birthday_share&utm_medium=copy')
})
