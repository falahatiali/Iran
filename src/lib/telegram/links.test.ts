import assert from 'node:assert/strict'
import test from 'node:test'
import { miniAppBase, shareUrl } from './links'

test('direct and main Mini App links are accepted and normalised', () => {
  assert.equal(miniAppBase('https://t.me/iiraan_bot/app'), 'https://t.me/iiraan_bot/app')
  assert.equal(miniAppBase(' https://telegram.me/IiraanBot/'), 'https://t.me/IiraanBot')
})

test('other hosts, non-bots, query strings, scripts and junk are refused', () => {
  for (const v of ['', undefined, null, 'http://t.me/iiraan_bot/app', 'https://evil.example/iiraan_bot', 'https://t.me/iiraanhistory', 'https://t.me/iiraan_bot/app?startapp=x', 'javascript:alert(1)', 'https://t.me/iiraan_bot/app/extra', 'https://t.me/iiraan_bot/a']) {
    assert.equal(miniAppBase(v), null, String(v))
  }
})

test('the share link carries the url and the text, encoded', () => {
  assert.equal(shareUrl('https://iiraan.com/chistan', 'چیستان #۴\n🟩'), 'https://t.me/share/url?url=https%3A%2F%2Fiiraan.com%2Fchistan&text=%DA%86%DB%8C%D8%B3%D8%AA%D8%A7%D9%86%20%23%DB%B4%0A%F0%9F%9F%A9')
})
