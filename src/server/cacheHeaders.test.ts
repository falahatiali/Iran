/* Which responses a shared cache may keep. Anything that depends on the session is private; only hashed assets
 * are immutable; public HTML may be shared because the server never renders a reader's name into it. */
import assert from 'node:assert/strict'
import test from 'node:test'
import config from '../../nitro.config'
import { CACHE, CACHE_BY_PATH } from './cachePolicy'

const rules = (config as { routeRules: Record<string, { headers?: Record<string, string> }> }).routeRules
const cc = (route: string) => rules[route]?.headers?.['Cache-Control']

for (const route of ['/_serverFn/**', '/admin/**', '/account/**', '/me', '/u/**']) {
  test(`${route} is private and never stored`, () => assert.equal(cc(route), 'private, no-store'))
}

test('hashed assets are immutable for a year', () => assert.equal(cc('/assets/**'), 'public, max-age=31536000, immutable'))

test('public pages may be shared, but only briefly and revalidated', () => {
  const v = cc('/**')!
  assert.match(v, /^public, max-age=0, s-maxage=\d{1,3},/)
})

test('the anniversary calendar depends only on its link: shared, for hours (calendars poll it about daily)', () => {
  assert.equal(cc('/calendar/**'), 'public, max-age=3600, s-maxage=21600')
})

const header = (route: string, name: string) => rules[route]?.headers?.[name]

test('the Telegram Mini App is private, and the only route Telegram Web may frame', () => {
  for (const route of ['/tg', '/tg/**']) {
    assert.equal(cc(route), 'private, no-store')
    const policy = header(route, 'Content-Security-Policy')!
    assert.match(policy, /frame-ancestors 'self' https:\/\/web\.telegram\.org;/)
    assert.match(policy, /script-src [^;]*https:\/\/telegram\.org/)
    assert.equal(header(route, 'X-Frame-Options'), '', 'emptied: frame-ancestors decides')
  }
  const site = header('/**', 'Content-Security-Policy')!
  assert.match(site, /frame-ancestors 'self';/)
  assert.equal(header('/**', 'X-Frame-Options'), 'SAMEORIGIN')
  // the Login Widget: its script and its button iframe, on every page; only /tg may be framed by Telegram Web
  assert.match(site, /script-src [^;]*https:\/\/telegram\.org/)
  assert.match(site, /frame-src 'self' https:\/\/oauth\.telegram\.org/)
  assert.doesNotMatch(site, /web\.telegram\.org/)
  const framable = Object.keys(rules).filter((r) => /web\.telegram\.org/.test(header(r, 'Content-Security-Policy') ?? ''))
  assert.deepEqual(framable.sort(), ['/tg', '/tg/**'])
})

test('nitro applies the central policy to every path it lists, and nothing else sets Cache-Control', () => {
  for (const [pattern, cls] of Object.entries(CACHE_BY_PATH)) assert.equal(cc(pattern), CACHE[cls], pattern)
  for (const [pattern, rule] of Object.entries(rules)) {
    if (rule.headers?.['Cache-Control'] !== undefined) assert.ok(pattern in CACHE_BY_PATH, `${pattern} sets Cache-Control outside cachePolicy.ts`)
  }
})

test('public HTML: no browser copy, a short edge copy (the deploy does not purge the edge), never no-store', () => {
  assert.equal(CACHE.page, 'public, max-age=0, s-maxage=300, stale-while-revalidate=300')
  const edge = Number(/s-maxage=(\d+)/.exec(CACHE.page)![1]) + Number(/stale-while-revalidate=(\d+)/.exec(CACHE.page)![1])
  assert.ok(edge <= 900, 'old HTML could outlive its assets for more than 15 minutes after a deploy')
  assert.doesNotMatch(CACHE.page, /no-store/)
})

test('everything per-reader is private', () => {
  for (const p of ['/_serverFn/**', '/admin/**', '/account/**', '/me', '/u/**', '/tg', '/tg/**']) assert.equal(CACHE_BY_PATH[p], 'private', p)
})
