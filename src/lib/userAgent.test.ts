import assert from 'node:assert/strict'
import { test } from 'node:test'
import { parseUserAgent } from './userAgent'

const cases: [string, Partial<ReturnType<typeof parseUserAgent>>][] = [
  ['Mozilla/5.0 (iPhone; CPU iPhone OS 17_5_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1',
    { device: 'mobile', os: 'iOS', osVersion: '17.5.1', browser: 'Safari', browserVersion: '17.5', bot: false }],
  ['Mozilla/5.0 (Linux; Android 14; SM-S918B) AppleWebKit/537.36 (KHTML, like Gecko) SamsungBrowser/25.0 Chrome/121.0.0.0 Mobile Safari/537.36',
    { device: 'mobile', os: 'Android', osVersion: '14', browser: 'Samsung Internet', browserVersion: '25.0' }],
  ['Mozilla/5.0 (Linux; Android 13; 22101316G Build/TP1A.220624.014; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/131.0.6778.135 Mobile Safari/537.36 Telegram-Android/11.5.3 (Xiaomi 22101316G; Android 13; SDK 33; AVERAGE)',
    { device: 'mobile', os: 'Android', browser: 'Telegram', browserVersion: '11.5' }],
  ['Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36 Edg/131.0.2903.86',
    { device: 'desktop', os: 'Windows', osVersion: '10/11', browser: 'Edge', browserVersion: '131.0' }],
  ['Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
    { device: 'desktop', os: 'macOS', osVersion: '10.15.7', browser: 'Chrome', browserVersion: '131.0' }],
  ['Mozilla/5.0 (X11; Linux x86_64; rv:133.0) Gecko/20100101 Firefox/133.0',
    { device: 'desktop', os: 'Linux', browser: 'Firefox', browserVersion: '133.0' }],
  ['Mozilla/5.0 (iPad; CPU OS 16_6 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) CriOS/120.0.6099.119 Mobile/15E148 Safari/604.1',
    { device: 'tablet', os: 'iPadOS', osVersion: '16.6', browser: 'Chrome' }],
  ['Mozilla/5.0 (Linux; Android 12; SM-X200) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
    { device: 'tablet', os: 'Android', osVersion: '12' }],
  ['Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36 OPR/106.0.0.0',
    { browser: 'Opera', browserVersion: '106.0' }],
]

test('common phones, tablets, desktops and in-app browsers', () => {
  for (const [ua, want] of cases) {
    const got = parseUserAgent(ua)
    for (const [k, v] of Object.entries(want)) assert.equal(got[k as keyof typeof got], v, `${k} of ${ua}`)
  }
})

test('an iPad in desktop mode reports Macintosh; touch points make it a tablet', () => {
  const ua = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.4 Safari/605.1.15'
  assert.equal(parseUserAgent(ua).device, 'desktop')
  assert.deepEqual([parseUserAgent(ua, true).device, parseUserAgent(ua, true).os], ['tablet', 'iPadOS'])
})

test('bots, scripts, headless browsers and empty agents are bots', () => {
  for (const ua of [
    'Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)',
    'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) HeadlessChrome/131.0.0.0 Safari/537.36',
    'TelegramBot (like TwitterBot)', 'curl/8.5.0', 'python-requests/2.31', 'facebookexternalhit/1.1', '', null,
  ]) assert.equal(parseUserAgent(ua).bot, true, String(ua))
  assert.equal(parseUserAgent(cases[0][0]).bot, false)
})
