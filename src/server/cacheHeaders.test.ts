/* Which responses a shared cache may keep. Anything that depends on the session is private; only hashed assets
 * are immutable; public HTML may be shared because the server never renders a reader's name into it. */
import assert from 'node:assert/strict'
import test from 'node:test'
import config from '../../nitro.config'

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
