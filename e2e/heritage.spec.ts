import { test, expect } from './fixtures'

test('the heritage list shows thirty works and each has its own page with the UNESCO source', async ({ page }) => {
  await page.goto('/heritage')
  await expect(page.locator('.hg-cards li')).toHaveCount(30)
  await page.getByRole('link', { name: /تخت‌جمشید/ }).first().click()
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('تخت‌جمشید')
  await expect(page.locator('.hg-src a')).toHaveAttribute('href', 'https://whc.unesco.org/en/list/114')
  await page.locator('#main').getByRole('link', { name: 'بایگانی تخت‌جمشید' }).click()
  await expect(page).toHaveURL(/\/archives/)
})
