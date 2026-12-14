/* Google sign-in stays hidden and harmless until the server has GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET.
 * (The shared test server has neither.) The real round trip needs Google, so it is covered by unit tests. */
import { test, expect } from '@playwright/test'

test('without Google keys the start link only sends the reader back to sign-in', async ({ request }) => {
  const r = await request.get('/account/google?next=/me', { maxRedirects: 0 })
  expect(r.status()).toBe(302)
  expect(r.headers().location).toBe('/account/login?google=off')
  expect(r.headers()['cache-control']).toContain('no-store')
})

test('a forged callback is refused without signing anyone in', async ({ request }) => {
  const r = await request.get('/account/google/callback?code=x&state=y', { maxRedirects: 0 })
  expect(r.status()).toBe(302)
  expect(r.headers().location).toContain('/account/login?google=')
  expect(r.headers()['set-cookie'] ?? '').not.toContain('session')
})

test('the sign-in page shows no Google button when the keys are missing', async ({ page }) => {
  await page.goto('/account/login')
  await expect(page.getByRole('button', { name: /ورود/ }).first()).toBeVisible()
  await expect(page.getByText('ادامه با گوگل')).toHaveCount(0)
})
