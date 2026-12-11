/* What an uptime monitor and a broken request see: the health endpoint, and errors that keep their status and say
 * nothing about the server (docs/OPERATIONS.md). */
import { expect, test } from '@playwright/test'

test('the health endpoint says the server and its databases answer, and is never cached', async ({ request }) => {
  const res = await request.get('/healthz')
  expect(res.status()).toBe(200)
  expect(await res.json()).toEqual({ ok: true })
  expect(res.headers()['cache-control']).toBe('private, no-store')
  expect(res.headers()['content-type']).toContain('application/json')
})

test('a malformed address is a 400 with a fixed text, not a 200 with the error\'s own message', async ({ request }) => {
  const res = await request.get('/%E0%A4%A')
  expect(res.status()).toBe(400)
  expect(await res.text()).toBe('Bad Request')
  expect(res.headers()['cache-control']).toBe('no-store')
})

test('a page that does not exist is still the site\'s own 404 page', async ({ request }) => {
  const res = await request.get('/no-such-page-here')
  expect(res.status()).toBe(404)
  expect(await res.text()).toContain('<html lang="fa" dir="rtl">')
})
