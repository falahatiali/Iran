import { test, expect } from './fixtures'

test('the coin house lists the coins in time order', async ({ page }) => {
  await page.goto('/coins')
  await expect(page.locator('.cn-list > li').first()).toContainText('دریک')
  await expect(page.locator('.cn-list > li')).toHaveCount(9)
  await page.locator('.cn-see a').first().click()
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
})
