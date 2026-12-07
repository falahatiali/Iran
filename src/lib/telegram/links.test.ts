import assert from 'node:assert/strict'
import test from 'node:test'
import { isMiniAppPath, miniAppBase, routeLink, shareUrl } from './links'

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

test('Mini App paths', () => {
  for (const p of ['/tg', '/tg/chistan']) assert.equal(isMiniAppPath(p), true, p)
  for (const p of ['/', '/tgx', '/festivals/sadeh', '/en/tg']) assert.equal(isMiniAppPath(p), false, p)
})

test('links inside Telegram: own pages through the router, t.me in Telegram, the rest in the browser', () => {
  const here = 'https://iiraan.com/tg/chistan'
  assert.deepEqual(routeLink('/king/cyrus-ii', here), { kind: 'internal', href: '/king/cyrus-ii' })
  assert.deepEqual(routeLink('https://iiraan.com/festivals/sadeh?x=1#a', here), { kind: 'internal', href: '/festivals/sadeh?x=1#a' })
  assert.deepEqual(routeLink('#top', here), { kind: 'ignore' })
  assert.deepEqual(routeLink('https://t.me/iiraanhistory', here), { kind: 'telegram', url: 'https://t.me/iiraanhistory' })
  assert.deepEqual(routeLink('https://www.britishmuseum.org/collection', here), { kind: 'external', url: 'https://www.britishmuseum.org/collection' })
  assert.deepEqual(routeLink('mailto:a@b.c', here), { kind: 'ignore' })
  assert.deepEqual(routeLink('javascript:alert(1)', here), { kind: 'ignore' })
})
