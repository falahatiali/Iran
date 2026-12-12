import { test, expect, hydrated } from './fixtures'

test('the compass turns four answers into five pages', async ({ page }) => {
  await page.goto('/compass')
  await hydrated(page)
  await expect(page.locator('.cp-result')).toContainText('۰ از ۴')
  await page.getByLabel('قانون، آزادی و دارایی مردم').check()
  await page.getByLabel('ایران باستان').check()
  await page.getByLabel('آرام و با متن').check()
  await page.getByLabel('نه، از خود تاریخ').check()
  await expect(page.getByRole('heading', { name: 'راه تو' })).toBeVisible()
  await expect(page.locator('.cp-result li')).toHaveCount(5)
  await page.locator('.cp-result li a').first().click()
  await expect(page.locator('h1')).toBeVisible()
})
