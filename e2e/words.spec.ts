import { test, expect } from './fixtures'

test('the glossary lists its words and a word page explains it and links on', async ({ page }) => {
  await page.goto('/words')
  await expect(page.locator('.wd-list li').first()).toBeVisible()
  await page.getByRole('link', { name: /ساتراپ/ }).first().click()
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('ساتراپ')
  await page.locator('.wd-see a').first().click()
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
  expect((await page.request.get('/words/nothing')).status()).toBe(404)
})
