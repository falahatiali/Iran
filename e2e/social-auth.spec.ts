/* Telegram Login Widget & GitHub OAuth stay hidden and harmless until their server keys are configured. */
import { test, expect } from '@playwright/test'

test('without GitHub keys the start link redirects cleanly with no-store', async ({ request }) => {
  const r = await request.get('/account/github?next=/me', { maxRedirects: 0 })
  expect(r.status()).toBe(302)
  expect(r.headers().location).toBe('/account/login?github=off')
  expect(r.headers()['cache-control']).toContain('no-store')
})

test('forged GitHub callback is refused without setting a session cookie', async ({ request }) => {
  const r = await request.get('/account/github/callback?code=fake&state=fake', { maxRedirects: 0 })
  expect(r.status()).toBe(302)
  expect(r.headers().location).toContain('/account/login?github=')
  expect(r.headers()['set-cookie'] ?? '').not.toContain('session')
})

test('forged Telegram callback is refused without setting a session cookie', async ({ request }) => {
  const r = await request.get('/account/telegram/callback?id=1&first_name=Ali&auth_date=1700000000&hash=' + '0'.repeat(64), {
    maxRedirects: 0,
  })
  expect(r.status()).toBe(302)
  expect(r.headers().location).toContain('/account/login?telegram=')
  expect(r.headers()['set-cookie'] ?? '').not.toContain('session')
})

test('sign-in page hides unconfigured social buttons with zero console errors or overflow', async ({ page }) => {
  const errors: string[] = []
  page.on('pageerror', (e) => errors.push(String(e)))
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()) })

  await page.goto('/account/login')
  await expect(page.getByRole('button', { name: /ورود/ }).first()).toBeVisible()
  await expect(page.getByText('ورود با گیت‌هاب')).toHaveCount(0)
  await expect(page.getByText('ورود با تلگرام')).toHaveCount(0)

  const overflow = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth)
  expect(overflow).toBe(false)
  expect(errors).toEqual([])
})
