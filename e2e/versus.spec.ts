import { test, expect, hydrated } from './fixtures'

test('a chosen pair sits side by side, and any two rulers can be picked', async ({ page }) => {
  await page.goto('/versus/cyrus-ii/darius-i')
  await expect(page.getByRole('heading', { level: 1 })).toContainText('کوروش')
  await expect(page.locator('.vs-row').first()).toContainText('هخامنشیان')
  await expect(page.locator('.vs-rel')).toContainText('سال')

  await page.goto('/versus')
  await hydrated(page)
  await page.getByLabel('نخستین').selectOption('ardashir-i')
  await page.getByLabel('دومین').selectOption('mahmud')
  await page.getByRole('button', { name: 'بسنج' }).click()
  await expect(page).toHaveURL(/\/versus\/ardashir-i\/mahmud$/)
  await expect(page.getByRole('heading', { level: 1 })).toContainText('و')
})

test('the chosen pairs are listed and linked', async ({ page }) => {
  await page.goto('/versus')
  await expect(page.locator('.vs-pairs li')).toHaveCount(14)
  const res = await page.request.get('/versus/cyrus-ii/nobody')
  expect(res.status()).toBe(404)
})
