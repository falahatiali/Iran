import { test, expect } from './fixtures'

test('the inscriptions list opens a page with its facts and references', async ({ page }) => {
  await page.goto('/inscriptions')
  await expect(page.locator('.in-list li').first()).toBeVisible()
  await page.getByRole('link', { name: /سنگ‌نبشتهٔ بیستون/ }).first().click()
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('سنگ‌نبشتهٔ بیستون')
  await expect(page.locator('.in-facts')).toContainText('پارسی باستان')
  await expect(page.locator('.in-refs li').first()).toBeVisible()
  expect((await page.request.get('/inscriptions/nothing')).status()).toBe(404)
})
