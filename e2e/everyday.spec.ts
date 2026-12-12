import { test, expect, hydrated } from './fixtures'

test('everyday index lists periods and a period page shows sources', async ({ page }) => {
  await page.goto('/everyday')
  await hydrated(page)
  await expect(page.getByRole('heading', { level: 1 })).toContainText('مردم')
  await page.getByRole('link', { name: /قاجار/ }).first().click()
  await expect(page).toHaveURL(/\/everyday\/qajar$/)
  await expect(page.getByText('منبع:').first()).toBeVisible()
})
