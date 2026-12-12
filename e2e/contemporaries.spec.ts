import { test, expect, hydrated } from './fixtures'

test('a year shows Iran and the world side by side, and any year can be typed', async ({ page }) => {
  await page.goto('/contemporaries/bce-490')
  await expect(page.getByRole('heading', { level: 1 })).toContainText('۴۹۰ پ.م')
  await expect(page.locator('#ct-iran')).toBeVisible()
  await expect(page.locator('.ct-world')).toContainText('ماراتن')

  await page.goto('/contemporaries')
  await hydrated(page)
  await page.getByLabel('سال', { exact: true }).fill('۱۴۹۲')
  await page.getByRole('button', { name: 'ببین' }).click()
  await expect(page).toHaveURL(/\/contemporaries\/1492$/)
  await expect(page.locator('.ct-world')).toContainText('کلمب')
  expect((await page.request.get('/contemporaries/0')).status()).toBe(404)
  expect((await page.request.get('/contemporaries/abc')).status()).toBe(404)
})
