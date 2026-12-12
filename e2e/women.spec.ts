import { test, expect } from './fixtures'

test('the women list opens a woman\'s page with her sources', async ({ page }) => {
  await page.goto('/women')
  await expect(page.locator('.wm-list li').first()).toBeVisible()
  await page.getByRole('link', { name: /پوراندخت/ }).first().click()
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('پوراندخت')
  await expect(page.locator('.wm-src li').first()).toBeVisible()
  await page.locator('.wm-see a').first().click()
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
  expect((await page.request.get('/women/nobody')).status()).toBe(404)
})
